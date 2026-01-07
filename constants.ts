
import { WeeklyMenu } from './types';

export const DAYS_OF_WEEK = [
  'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'
];

export const CATEGORIES = [
  'Proteínas', 'Legumes & Frutas', 'Grãos & Cereais', 'Laticínios', 'Padaria', 'Outros'
];

export const QUICK_DISHES = [
  { name: 'Arroz e Feijão', category: 'Grãos & Cereais' },
  { name: 'Frango Grelhado', category: 'Proteínas' },
  { name: 'Ovos Mexidos', category: 'Proteínas' },
  { name: 'Salada de Folhas', category: 'Legumes & Frutas' },
  { name: 'Macarrão ao Sugo', category: 'Grãos & Cereais' },
  { name: 'Purê de Batata', category: 'Legumes & Frutas' },
  { name: 'Peixe Assado', category: 'Proteínas' },
  { name: 'Legumes Salteados', category: 'Legumes & Frutas' },
  { name: 'Tapioca', category: 'Grãos & Cereais' },
  { name: 'Pão Integral', category: 'Padaria' },
  { name: 'Iogurte com Frutas', category: 'Laticínios' },
  { name: 'Carne Moída', category: 'Proteínas' }
];

export const createEmptyWeek = (): WeeklyMenu => 
  DAYS_OF_WEEK.map((day, index) => ({
    id: `day-${index}`,
    name: day,
    meals: {
      breakfast: { id: `b-${index}`, text: '', notes: '' },
      lunch: { id: `l-${index}`, text: '', notes: '' },
      dinner: { id: `d-${index}`, text: '', notes: '' },
    }
  }));
