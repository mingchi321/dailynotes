export type ExpenseType = "income" | "expense";

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  type: ExpenseType;
  category: string;
  date: string;
  remark: string | null;
  created_at: string;
}

export interface Diary {
  id: string;
  user_id: string;
  content: string;
  mood: string | null;
  date: string;
  created_at: string;
}
