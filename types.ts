
export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface Meal {
  id: string;
  text: string;
  notes: string;
}

export interface DayMenu {
  id: string;
  name: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
  manual?: boolean;
}

export type WeeklyMenu = DayMenu[];

export interface Theme {
  isDark: boolean;
}
