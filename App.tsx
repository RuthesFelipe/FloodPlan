
import React, { useState, useEffect, useCallback } from 'react';
import { WeeklyMenu, ShoppingItem, MealType } from './types';
import { createEmptyWeek, QUICK_DISHES, CATEGORIES } from './constants';
import { SunIcon, MoonIcon, TrashIcon, CopyIcon, MagicIcon, PlusIcon, CheckIcon, DownloadIcon } from './components/Icons';
import { generateSmartShoppingList } from './services/geminiService';

const App: React.FC = () => {
  const [menu, setMenu] = useState<WeeklyMenu>(createEmptyWeek());
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'shopping'>('menu');
  const [selectedMeal, setSelectedMeal] = useState<{ dayId: string; type: MealType } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Persistence
  useEffect(() => {
    const savedMenu = localStorage.getItem('meal_planner_menu');
    const savedShopping = localStorage.getItem('meal_planner_shopping');
    const savedTheme = localStorage.getItem('meal_planner_theme');
    
    if (savedMenu) setMenu(JSON.parse(savedMenu));
    if (savedShopping) setShoppingList(JSON.parse(savedShopping));
    if (savedTheme === 'dark') setIsDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('meal_planner_menu', JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem('meal_planner_shopping', JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem('meal_planner_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.body.classList.add('bg-gray-950', 'text-gray-100');
      document.body.classList.remove('bg-gray-50', 'text-gray-950');
    } else {
      document.body.classList.add('bg-gray-50', 'text-gray-950');
      document.body.classList.remove('bg-gray-950', 'text-gray-100');
    }
  }, [isDarkMode]);

  const updateMeal = (dayId: string, type: MealType, text: string) => {
    setMenu(prev => prev.map(day => {
      if (day.id === dayId) {
        return {
          ...day,
          meals: {
            ...day.meals,
            [type]: { ...day.meals[type], text }
          }
        };
      }
      return day;
    }));
  };

  const updateNotes = (dayId: string, type: MealType, notes: string) => {
    setMenu(prev => prev.map(day => {
      if (day.id === dayId) {
        return {
          ...day,
          meals: {
            ...day.meals,
            [type]: { ...day.meals[type], notes }
          }
        };
      }
      return day;
    }));
  };

  const addQuickDish = (dish: string) => {
    if (!selectedMeal) return;
    const { dayId, type } = selectedMeal;
    const currentText = menu.find(d => d.id === dayId)?.meals[type].text || '';
    const newText = currentText ? `${currentText}, ${dish}` : dish;
    updateMeal(dayId, type, newText);
  };

  const clearWeek = () => {
    if (confirm('Deseja limpar todo o cardápio?')) {
      setMenu(createEmptyWeek());
      setShoppingList([]);
    }
  };

  const duplicateWeek = () => {
    alert('Funcionalidade: Esta semana foi salva como base!');
  };

  const handleSmartShoppingList = async () => {
    setIsGenerating(true);
    const newList = await generateSmartShoppingList(menu);
    setShoppingList(prev => {
        const manualItems = prev.filter(item => item.manual);
        return [...newList, ...manualItems];
    });
    setIsGenerating(false);
    setActiveTab('shopping');
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const addManualItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('item') as HTMLInputElement;
    if (input.value.trim()) {
      const newItem: ShoppingItem = {
        id: `manual-${Date.now()}`,
        name: input.value.trim(),
        category: 'Outros',
        checked: false,
        manual: true
      };
      setShoppingList(prev => [...prev, newItem]);
      input.value = '';
    }
  };

  const exportList = () => {
    const text = shoppingList
      .sort((a, b) => a.category.localeCompare(b.category))
      .map(item => `[${item.checked ? 'x' : ' '}] ${item.name} (${item.category})`)
      .join('\n');
    
    const blob = new Blob([`LISTA DE COMPRAS\n\n${text}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lista-de-compras.txt';
    a.click();
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-4 py-3 border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-2 rounded-lg text-white">
              <DownloadIcon />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">FoodPlan</h1>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400"
              aria-label="Trocar tema"
            >
              {isDarkMode ? <SunIcon /> : <MoonIcon />}
            </button>
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('menu')}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'menu' ? 'bg-white dark:bg-gray-700 text-orange-600 dark:text-orange-400 shadow-sm' : 'text-gray-500'}`}
              >
                Cardápio
              </button>
              <button 
                onClick={() => setActiveTab('shopping')}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all ${activeTab === 'shopping' ? 'bg-white dark:bg-gray-700 text-orange-600 dark:text-orange-400 shadow-sm' : 'text-gray-500'}`}
              >
                Compras
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 pb-24">
        {activeTab === 'menu' ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Plano da Semana</h2>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <button 
                    onClick={clearWeek}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-semibold border border-gray-300 text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all dark:border-gray-700 dark:text-gray-300 dark:hover:bg-red-950/30"
                  >
                    <TrashIcon /> Limpar
                  </button>
                  <button 
                    onClick={duplicateWeek}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-semibold border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-all dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    <CopyIcon /> Duplicar
                  </button>
                  <button 
                    onClick={handleSmartShoppingList}
                    disabled={isGenerating}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all shadow-md shadow-orange-600/20 disabled:opacity-50"
                  >
                    {isGenerating ? 'Gerando...' : <><MagicIcon /> Lista Inteligente</>}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {menu.map((day) => (
                  <DayCard 
                    key={day.id} 
                    day={day} 
                    selectedMeal={selectedMeal}
                    setSelectedMeal={setSelectedMeal}
                    updateMeal={updateMeal}
                    updateNotes={updateNotes}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="sticky top-24">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <PlusIcon /> Pratos Rápidos
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 bg-orange-50 dark:bg-orange-950/30 p-2 rounded border border-orange-100 dark:border-orange-900/50">
                    {selectedMeal 
                      ? `Editando ${menu.find(d => d.id === selectedMeal.dayId)?.name} (${selectedMeal.type === 'breakfast' ? 'Café' : selectedMeal.type === 'lunch' ? 'Almoço' : 'Jantar'})`
                      : 'Toque em uma refeição para preencher.'}
                  </p>
                  <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                    {QUICK_DISHES.map((dish, i) => (
                      <button
                        key={i}
                        onClick={() => addQuickDish(dish.name)}
                        disabled={!selectedMeal}
                        className="w-full text-left px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/30 border border-gray-100 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-800 transition-all disabled:opacity-40 disabled:cursor-not-allowed group flex justify-between items-center"
                      >
                        <span className="font-medium text-gray-800 dark:text-gray-200">{dish.name}</span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-orange-600">{dish.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">O que comprar</h2>
              <div className="flex gap-2 w-full sm:w-auto">
                <button 
                  onClick={exportList}
                  className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-2 text-sm font-bold border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  <DownloadIcon /> Exportar
                </button>
                <button 
                  onClick={handleSmartShoppingList}
                  disabled={isGenerating}
                  className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-2 text-sm font-bold bg-orange-600 text-white rounded-lg hover:bg-orange-700 shadow-md shadow-orange-600/20 disabled:opacity-50"
                >
                  {isGenerating ? 'Calculando...' : <MagicIcon />}
                </button>
              </div>
            </div>

            <form onSubmit={addManualItem} className="flex gap-2">
              <input 
                name="item"
                type="text" 
                placeholder="Adicionar item à lista..." 
                className="flex-1 px-4 py-2.5 rounded-lg border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none font-medium"
              />
              <button type="submit" className="px-5 py-2.5 bg-gray-900 dark:bg-white dark:text-gray-900 text-white rounded-lg hover:bg-black transition-colors">
                <PlusIcon />
              </button>
            </form>

            <div className="space-y-8">
              {CATEGORIES.map(cat => {
                const items = shoppingList.filter(i => i.category === cat);
                if (items.length === 0) return null;

                return (
                  <div key={cat} className="space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 border-b-2 border-gray-100 dark:border-gray-800 pb-2">{cat}</h3>
                    <div className="grid gap-2">
                      {items.map(item => (
                        <div 
                          key={item.id}
                          onClick={() => toggleShoppingItem(item.id)}
                          className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${item.checked ? 'bg-gray-50 dark:bg-gray-900 border-transparent opacity-50' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm hover:border-orange-200'}`}
                        >
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center border-2 transition-colors ${item.checked ? 'bg-orange-600 border-orange-600 text-white' : 'border-gray-300 dark:border-gray-600'}`}>
                            {item.checked && <CheckIcon />}
                          </div>
                          <span className={`text-base ${item.checked ? 'line-through text-gray-500' : 'font-bold text-gray-800 dark:text-gray-100'}`}>{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {shoppingList.length === 0 && (
              <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                <div className="text-orange-600 mb-4 flex justify-center opacity-30">
                  <DownloadIcon />
                </div>
                <p className="text-gray-500 font-medium">Sua lista está vazia.</p>
                <button 
                  onClick={handleSmartShoppingList}
                  className="mt-4 text-orange-600 font-bold hover:underline"
                >
                  Criar lista automática a partir do cardápio
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 border-t border-gray-200 dark:border-gray-800 text-center text-xs font-bold text-gray-500 uppercase tracking-tighter">
        &copy; FoodPlan &bull; Planejamento Prático
      </footer>
    </div>
  );
};

// Subcomponents
const DayCard: React.FC<{
  day: any;
  selectedMeal: any;
  setSelectedMeal: any;
  updateMeal: any;
  updateNotes: any;
}> = ({ day, selectedMeal, setSelectedMeal, updateMeal, updateNotes }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden group">
      <div className="bg-gray-900 px-4 py-2.5">
        <h3 className="font-black text-white uppercase text-[10px] tracking-widest">{day.name}</h3>
      </div>
      <div className="p-4 space-y-4">
        <MealInput 
          label="Café" 
          type="breakfast" 
          value={day.meals.breakfast.text} 
          notes={day.meals.breakfast.notes}
          isSelected={selectedMeal?.dayId === day.id && selectedMeal?.type === 'breakfast'}
          onSelect={() => setSelectedMeal({ dayId: day.id, type: 'breakfast' })}
          onChange={(v) => updateMeal(day.id, 'breakfast', v)}
          onNoteChange={(n) => updateNotes(day.id, 'breakfast', n)}
        />
        <MealInput 
          label="Almoço" 
          type="lunch" 
          value={day.meals.lunch.text} 
          notes={day.meals.lunch.notes}
          isSelected={selectedMeal?.dayId === day.id && selectedMeal?.type === 'lunch'}
          onSelect={() => setSelectedMeal({ dayId: day.id, type: 'lunch' })}
          onChange={(v) => updateMeal(day.id, 'lunch', v)}
          onNoteChange={(n) => updateNotes(day.id, 'lunch', n)}
        />
        <MealInput 
          label="Jantar" 
          type="dinner" 
          value={day.meals.dinner.text} 
          notes={day.meals.dinner.notes}
          isSelected={selectedMeal?.dayId === day.id && selectedMeal?.type === 'dinner'}
          onSelect={() => setSelectedMeal({ dayId: day.id, type: 'dinner' })}
          onChange={(v) => updateMeal(day.id, 'dinner', v)}
          onNoteChange={(n) => updateNotes(day.id, 'dinner', n)}
        />
      </div>
    </div>
  );
};

const MealInput: React.FC<{
  label: string;
  type: MealType;
  value: string;
  notes: string;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (v: string) => void;
  onNoteChange: (n: string) => void;
}> = ({ label, type, value, notes, isSelected, onSelect, onChange, onNoteChange }) => {
  return (
    <div 
      className={`space-y-1.5 p-3 rounded-xl transition-all border-2 ${isSelected ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20' : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50'}`}
      onClick={onSelect}
    >
      <div className="flex justify-between items-center">
        <span className={`text-[9px] font-black uppercase tracking-wider ${isSelected ? 'text-orange-600' : 'text-gray-400 dark:text-gray-500'}`}>{label}</span>
      </div>
      <input 
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Definir prato..."
        className="w-full bg-transparent border-none focus:ring-0 px-0 py-0 text-sm font-bold text-gray-900 dark:text-gray-100 placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none"
      />
      <input 
        type="text"
        value={notes}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="Observações..."
        className="w-full bg-transparent border-none focus:ring-0 px-0 text-[11px] font-medium text-gray-500 italic placeholder:text-gray-300 dark:placeholder:text-gray-700 outline-none"
      />
    </div>
  );
};

export default App;
