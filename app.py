import uuid
from datetime import datetime, timezone
from functools import wraps

from flask import Flask, render_template, request, redirect, url_for, flash, jsonify, session
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash

from config import Config
from models import db, User, Transaction, Budget, ChatMessage
from chat_service import ChatService

app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'

chat_service = ChatService(app.config['ANTHROPIC_API_KEY'])

CATEGORIES = [
    'Housing', 'Transportation', 'Food & Dining', 'Utilities',
    'Healthcare', 'Insurance', 'Entertainment', 'Shopping',
    'Education', 'Savings & Investments', 'Debt Payments',
    'Personal Care', 'Travel', 'Gifts & Donations', 'Other'
]

INCOME_CATEGORIES = [
    'Salary', 'Freelance', 'Investments', 'Rental Income',
    'Business', 'Side Hustle', 'Gifts', 'Other'
]


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


# --- Auth Routes ---

@app.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '')
        if not username or not email or not password:
            flash('All fields are required.', 'error')
            return render_template('register.html')
        if User.query.filter_by(username=username).first():
            flash('Username already taken.', 'error')
            return render_template('register.html')
        if User.query.filter_by(email=email).first():
            flash('Email already registered.', 'error')
            return render_template('register.html')
        user = User(
            username=username,
            email=email,
            password_hash=generate_password_hash(password)
        )
        db.session.add(user)
        db.session.commit()
        login_user(user)
        flash('Account created successfully!', 'success')
        return redirect(url_for('dashboard'))
    return render_template('register.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    if request.method == 'POST':
        username = request.form.get('username', '')
        password = request.form.get('password', '')
        user = User.query.filter_by(username=username).first()
        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            next_page = request.args.get('next')
            return redirect(next_page or url_for('dashboard'))
        flash('Invalid username or password.', 'error')
    return render_template('login.html')


@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))


# --- Dashboard ---

@app.route('/')
@login_required
def dashboard():
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1).date()

    transactions = Transaction.query.filter_by(user_id=current_user.id).order_by(
        Transaction.date.desc()
    ).limit(10).all()

    month_transactions = Transaction.query.filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= month_start
    ).all()

    total_income = sum(t.amount for t in month_transactions if t.transaction_type == 'income')
    total_expenses = sum(t.amount for t in month_transactions if t.transaction_type == 'expense')
    balance = total_income - total_expenses

    expense_by_category = {}
    for t in month_transactions:
        if t.transaction_type == 'expense':
            expense_by_category[t.category] = expense_by_category.get(t.category, 0) + t.amount

    budgets = Budget.query.filter_by(
        user_id=current_user.id, month=now.month, year=now.year
    ).all()

    budget_data = []
    for b in budgets:
        spent = expense_by_category.get(b.category, 0)
        budget_data.append({
            'category': b.category,
            'budgeted': b.amount,
            'spent': spent,
            'remaining': b.amount - spent,
            'percent': min(round((spent / b.amount) * 100), 100) if b.amount > 0 else 0
        })

    return render_template('dashboard.html',
                           transactions=transactions,
                           total_income=total_income,
                           total_expenses=total_expenses,
                           balance=balance,
                           expense_by_category=expense_by_category,
                           budget_data=budget_data)


# --- Transactions ---

@app.route('/transactions')
@login_required
def transactions():
    page = request.args.get('page', 1, type=int)
    filter_type = request.args.get('type', 'all')
    filter_category = request.args.get('category', 'all')

    query = Transaction.query.filter_by(user_id=current_user.id)
    if filter_type != 'all':
        query = query.filter_by(transaction_type=filter_type)
    if filter_category != 'all':
        query = query.filter_by(category=filter_category)

    txns = query.order_by(Transaction.date.desc()).paginate(page=page, per_page=20)

    return render_template('transactions.html',
                           transactions=txns,
                           categories=CATEGORIES,
                           income_categories=INCOME_CATEGORIES,
                           filter_type=filter_type,
                           filter_category=filter_category)


@app.route('/transactions/add', methods=['GET', 'POST'])
@login_required
def add_transaction():
    if request.method == 'POST':
        txn = Transaction(
            user_id=current_user.id,
            amount=float(request.form['amount']),
            category=request.form['category'],
            description=request.form.get('description', ''),
            transaction_type=request.form['transaction_type'],
            date=datetime.strptime(request.form['date'], '%Y-%m-%d').date()
        )
        db.session.add(txn)
        db.session.commit()
        flash('Transaction added successfully!', 'success')
        return redirect(url_for('transactions'))
    return render_template('add_transaction.html',
                           categories=CATEGORIES,
                           income_categories=INCOME_CATEGORIES)


@app.route('/transactions/delete/<int:id>', methods=['POST'])
@login_required
def delete_transaction(id):
    txn = Transaction.query.get_or_404(id)
    if txn.user_id != current_user.id:
        flash('Unauthorized.', 'error')
        return redirect(url_for('transactions'))
    db.session.delete(txn)
    db.session.commit()
    flash('Transaction deleted.', 'success')
    return redirect(url_for('transactions'))


# --- Budgets ---

@app.route('/budgets', methods=['GET', 'POST'])
@login_required
def budgets():
    now = datetime.now(timezone.utc)
    if request.method == 'POST':
        category = request.form['category']
        amount = float(request.form['amount'])
        existing = Budget.query.filter_by(
            user_id=current_user.id, category=category,
            month=now.month, year=now.year
        ).first()
        if existing:
            existing.amount = amount
        else:
            budget = Budget(
                user_id=current_user.id,
                category=category,
                amount=amount,
                month=now.month,
                year=now.year
            )
            db.session.add(budget)
        db.session.commit()
        flash('Budget updated!', 'success')
        return redirect(url_for('budgets'))

    user_budgets = Budget.query.filter_by(
        user_id=current_user.id, month=now.month, year=now.year
    ).all()

    month_expenses = Transaction.query.filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == 'expense',
        Transaction.date >= now.replace(day=1).date()
    ).all()

    expense_by_cat = {}
    for t in month_expenses:
        expense_by_cat[t.category] = expense_by_cat.get(t.category, 0) + t.amount

    budget_data = []
    for b in user_budgets:
        spent = expense_by_cat.get(b.category, 0)
        budget_data.append({
            'id': b.id,
            'category': b.category,
            'budgeted': b.amount,
            'spent': spent,
            'remaining': b.amount - spent,
            'percent': min(round((spent / b.amount) * 100), 100) if b.amount > 0 else 0
        })

    return render_template('budgets.html',
                           budget_data=budget_data,
                           categories=CATEGORIES)


@app.route('/budgets/delete/<int:id>', methods=['POST'])
@login_required
def delete_budget(id):
    budget = Budget.query.get_or_404(id)
    if budget.user_id != current_user.id:
        flash('Unauthorized.', 'error')
        return redirect(url_for('budgets'))
    db.session.delete(budget)
    db.session.commit()
    flash('Budget removed.', 'success')
    return redirect(url_for('budgets'))


# --- Reports ---

@app.route('/reports')
@login_required
def reports():
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1).date()

    month_transactions = Transaction.query.filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= month_start
    ).all()

    income_by_cat = {}
    expense_by_cat = {}
    daily_data = {}

    for t in month_transactions:
        day_str = t.date.strftime('%Y-%m-%d')
        if day_str not in daily_data:
            daily_data[day_str] = {'income': 0, 'expense': 0}

        if t.transaction_type == 'income':
            income_by_cat[t.category] = income_by_cat.get(t.category, 0) + t.amount
            daily_data[day_str]['income'] += t.amount
        else:
            expense_by_cat[t.category] = expense_by_cat.get(t.category, 0) + t.amount
            daily_data[day_str]['expense'] += t.amount

    sorted_days = sorted(daily_data.keys())

    return render_template('reports.html',
                           income_by_cat=income_by_cat,
                           expense_by_cat=expense_by_cat,
                           daily_data=daily_data,
                           sorted_days=sorted_days)


# --- Chat API ---

@app.route('/chat', methods=['POST'])
@login_required
def chat():
    data = request.get_json()
    message = data.get('message', '').strip()
    mode = data.get('mode', 'analyst')
    session_id = data.get('session_id', str(uuid.uuid4()))

    if not message:
        return jsonify({'error': 'Message is required'}), 400

    # Save user message
    user_msg = ChatMessage(
        user_id=current_user.id,
        role='user',
        content=message,
        chat_mode=mode,
        session_id=session_id
    )
    db.session.add(user_msg)

    # Gather financial context
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1).date()
    month_transactions = Transaction.query.filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= month_start
    ).all()

    total_income = sum(t.amount for t in month_transactions if t.transaction_type == 'income')
    total_expenses = sum(t.amount for t in month_transactions if t.transaction_type == 'expense')

    expense_by_cat = {}
    for t in month_transactions:
        if t.transaction_type == 'expense':
            expense_by_cat[t.category] = expense_by_cat.get(t.category, 0) + t.amount

    budgets = Budget.query.filter_by(
        user_id=current_user.id, month=now.month, year=now.year
    ).all()

    financial_context = {
        'month_income': total_income,
        'month_expenses': total_expenses,
        'balance': total_income - total_expenses,
        'expense_categories': expense_by_cat,
        'budgets': [{'category': b.category, 'amount': b.amount} for b in budgets],
        'transaction_count': len(month_transactions)
    }

    # Get chat history for context
    history = ChatMessage.query.filter_by(
        user_id=current_user.id,
        chat_mode=mode,
        session_id=session_id
    ).order_by(ChatMessage.created_at.asc()).limit(20).all()

    chat_history = [{'role': m.role, 'content': m.content} for m in history]

    # Get AI response
    reply = chat_service.get_response(message, mode, financial_context, chat_history)

    # Save assistant message
    assistant_msg = ChatMessage(
        user_id=current_user.id,
        role='assistant',
        content=reply,
        chat_mode=mode,
        session_id=session_id
    )
    db.session.add(assistant_msg)
    db.session.commit()

    return jsonify({
        'reply': reply,
        'session_id': session_id
    })


@app.route('/chat/history')
@login_required
def chat_history():
    mode = request.args.get('mode', 'analyst')
    session_id = request.args.get('session_id', '')

    if not session_id:
        return jsonify({'messages': []})

    messages = ChatMessage.query.filter_by(
        user_id=current_user.id,
        chat_mode=mode,
        session_id=session_id
    ).order_by(ChatMessage.created_at.asc()).all()

    return jsonify({
        'messages': [{'role': m.role, 'content': m.content} for m in messages]
    })


@app.route('/chat/new-session', methods=['POST'])
@login_required
def new_chat_session():
    return jsonify({'session_id': str(uuid.uuid4())})


# --- Init DB ---

with app.app_context():
    db.create_all()


if __name__ == '__main__':
    app.run(debug=True, port=5000)
