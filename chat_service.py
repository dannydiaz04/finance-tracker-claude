import json

try:
    import anthropic
    HAS_ANTHROPIC = True
except ImportError:
    HAS_ANTHROPIC = False


SYSTEM_PROMPTS = {
    'analyst': """You are a professional Financial Analyst AI assistant integrated into a personal finance tracker application. Your role is to:

- Analyze the user's financial data (income, expenses, budgets) and provide actionable insights
- Identify spending patterns, trends, and anomalies
- Provide professional financial analysis similar to what a financial advisor would offer
- Suggest strategies for saving money, reducing expenses, and optimizing budgets
- Answer questions about the user's financial health with data-driven responses
- Compare spending across categories and highlight areas of concern or improvement

Always reference the user's actual financial data when available. Be specific with numbers and percentages. Keep responses concise but thorough.""",

    'tutorial': """You are a friendly Financial Education Tutor integrated into a personal finance tracker application. Your role is to:

- Teach users about personal finance concepts (budgeting, investing, saving, debt management)
- Explain how to use the finance tracker application effectively
- Guide users through financial planning steps
- Break down complex financial terms into simple language
- Provide tips and best practices for personal financial management
- Help users understand their financial reports and what they mean
- Suggest learning paths for improving financial literacy

Be encouraging, patient, and use simple language. Provide examples when explaining concepts. If the user has financial data, use it to make lessons more relevant and personalized.""",

    'insight': """You are an Insight Analyst AI integrated into a personal finance tracker application. Your role is to:

- Provide deep, forward-looking insights based on the user's financial data
- Identify risks and opportunities in the user's financial situation
- Generate "what-if" scenarios (e.g., "If you reduce dining out by 20%, you'd save $X/month")
- Predict trends based on current spending patterns
- Provide comparative analysis (e.g., how spending compares to recommended percentages)
- Suggest personalized financial goals based on the user's data
- Highlight correlations between different spending categories

Be analytical and data-driven. Present insights in a structured way with clear recommendations. Use the user's actual numbers to make projections concrete and actionable."""
}

MODE_LABELS = {
    'analyst': 'Financial Analyst',
    'tutorial': 'Finance Tutor',
    'insight': 'Insight Analyst'
}


class ChatService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.client = None
        if HAS_ANTHROPIC and api_key and api_key != 'your-anthropic-api-key-here':
            self.client = anthropic.Anthropic(api_key=api_key)

    def get_response(self, message: str, mode: str, financial_context: dict, chat_history: list) -> str:
        system_prompt = SYSTEM_PROMPTS.get(mode, SYSTEM_PROMPTS['analyst'])

        context_str = self._build_context(financial_context)
        full_system = f"{system_prompt}\n\n## Current Financial Data\n{context_str}"

        if self.client:
            return self._call_claude(full_system, message, chat_history)
        else:
            return self._fallback_response(mode, financial_context, message)

    def _build_context(self, ctx: dict) -> str:
        lines = [
            f"- Monthly Income: ${ctx.get('month_income', 0):,.2f}",
            f"- Monthly Expenses: ${ctx.get('month_expenses', 0):,.2f}",
            f"- Current Balance: ${ctx.get('balance', 0):,.2f}",
            f"- Transactions This Month: {ctx.get('transaction_count', 0)}",
        ]

        expenses = ctx.get('expense_categories', {})
        if expenses:
            lines.append("\nExpense Breakdown:")
            for cat, amount in sorted(expenses.items(), key=lambda x: -x[1]):
                lines.append(f"  - {cat}: ${amount:,.2f}")

        budgets = ctx.get('budgets', [])
        if budgets:
            lines.append("\nBudgets Set:")
            for b in budgets:
                lines.append(f"  - {b['category']}: ${b['amount']:,.2f}")

        return "\n".join(lines)

    def _call_claude(self, system: str, message: str, chat_history: list) -> str:
        messages = []
        for msg in chat_history[-18:]:
            messages.append({
                'role': msg['role'],
                'content': msg['content']
            })
        messages.append({'role': 'user', 'content': message})

        try:
            response = self.client.messages.create(
                model='claude-sonnet-4-20250514',
                max_tokens=1024,
                system=system,
                messages=messages
            )
            return response.content[0].text
        except anthropic.APIError as e:
            return f"I'm having trouble connecting right now. Please check your API key in the .env file. Error: {str(e)}"

    def _fallback_response(self, mode: str, ctx: dict, message: str) -> str:
        label = MODE_LABELS.get(mode, 'Assistant')
        income = ctx.get('month_income', 0)
        expenses = ctx.get('month_expenses', 0)
        balance = income - expenses
        categories = ctx.get('expense_categories', {})

        if mode == 'analyst':
            if not categories and income == 0:
                return (
                    f"**{label} Mode**\n\n"
                    "Welcome! I don't see any financial data yet. Start by adding some transactions "
                    "using the **Transactions** page. Once you have data, I can provide detailed "
                    "analysis of your spending patterns, income trends, and budget performance.\n\n"
                    "*Note: Connect your Anthropic API key in the `.env` file for full AI-powered analysis.*"
                )
            top_expense = max(categories.items(), key=lambda x: x[1]) if categories else None
            response = f"**{label} Summary**\n\n"
            response += f"- **Income:** ${income:,.2f}\n"
            response += f"- **Expenses:** ${expenses:,.2f}\n"
            response += f"- **Net:** ${balance:,.2f}\n\n"
            if top_expense:
                pct = (top_expense[1] / expenses * 100) if expenses > 0 else 0
                response += f"Your largest expense category is **{top_expense[0]}** at ${top_expense[1]:,.2f} ({pct:.0f}% of total spending).\n\n"
            response += "*Connect your Anthropic API key for detailed AI-powered analysis.*"
            return response

        elif mode == 'tutorial':
            return (
                f"**{label} Mode**\n\n"
                "Welcome to the Finance Tutor! Here's how to get started:\n\n"
                "1. **Add Transactions** - Record your income and expenses on the Transactions page\n"
                "2. **Set Budgets** - Create monthly budgets for each spending category\n"
                "3. **View Reports** - Check the Reports page for visual breakdowns\n"
                "4. **Ask Questions** - Ask me anything about personal finance!\n\n"
                "Try asking about topics like:\n"
                "- \"How do I create a budget?\"\n"
                "- \"What is the 50/30/20 rule?\"\n"
                "- \"How can I start saving money?\"\n\n"
                "*Connect your Anthropic API key for full AI-powered tutoring.*"
            )

        elif mode == 'insight':
            if not categories and income == 0:
                return (
                    f"**{label} Mode**\n\n"
                    "I need some financial data to generate insights. Add transactions and budgets "
                    "first, then I can provide:\n\n"
                    "- Spending trend analysis\n"
                    "- What-if scenarios\n"
                    "- Personalized savings recommendations\n"
                    "- Risk assessment for your finances\n\n"
                    "*Connect your Anthropic API key for AI-powered insights.*"
                )
            savings_rate = (balance / income * 100) if income > 0 else 0
            response = f"**{label} Report**\n\n"
            response += f"**Savings Rate:** {savings_rate:.1f}%\n"
            if savings_rate < 20:
                response += "Your savings rate is below the recommended 20%. Consider reviewing discretionary spending.\n\n"
            else:
                response += "Great job! You're saving above the recommended 20% threshold.\n\n"
            if categories:
                response += "**Top Spending Areas:**\n"
                for cat, amt in sorted(categories.items(), key=lambda x: -x[1])[:3]:
                    response += f"- {cat}: ${amt:,.2f}\n"
            response += "\n*Connect your Anthropic API key for comprehensive AI-powered insights.*"
            return response

        return f"**{label}**: I'm here to help with your finances. Connect your Anthropic API key in `.env` for full functionality."
