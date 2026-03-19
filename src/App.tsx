import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChefHat, 
  Plus, 
  X, 
  Loader2, 
  Utensils, 
  Clock, 
  Flame, 
  Sparkles,
  ArrowRight,
  RefreshCw,
  Bookmark,
  BookmarkCheck,
  Trash2,
  History,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateRecipe, RecipePreferences } from './services/geminiService';

interface SavedRecipe {
  id: string;
  title: string;
  content: string;
  date: string;
}

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [currentIngredient, setCurrentIngredient] = useState('');
  const [mealType, setMealType] = useState('Dinner');
  const [cookingTime, setCookingTime] = useState('30 mins');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [dietary, setDietary] = useState<string[]>([]);
  const [recipe, setRecipe] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>(() => {
    const saved = localStorage.getItem('flavorcraft_saved_recipes');
    return saved ? JSON.parse(saved) : [];
  });
  const [showSaved, setShowSaved] = useState(false);

  const dietaryOptions = ['Vegan', 'Vegetarian', 'Gluten-Free', 'Keto', 'Dairy-Free', 'Low Carb'];

  React.useEffect(() => {
    localStorage.setItem('flavorcraft_saved_recipes', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  const addIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentIngredient.trim() && !ingredients.includes(currentIngredient.trim())) {
      setIngredients([...ingredients, currentIngredient.trim()]);
      setCurrentIngredient('');
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const toggleDietary = (option: string) => {
    setDietary(prev => 
      prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
    );
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const prefs: RecipePreferences = {
        ingredients,
        dietaryRestrictions: dietary,
        mealType,
        cookingTime,
        skillLevel
      };
      const result = await generateRecipe(prefs);
      setRecipe(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setRecipe(null);
    setError(null);
  };

  const handleSave = () => {
    if (!recipe) return;
    
    // Try to extract title from H1 markdown
    const titleMatch = recipe.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1] : `Recipe ${new Date().toLocaleDateString()}`;
    
    const newSaved: SavedRecipe = {
      id: Date.now().toString(),
      title,
      content: recipe,
      date: new Date().toLocaleDateString()
    };
    
    setSavedRecipes([newSaved, ...savedRecipes]);
  };

  const deleteSaved = (id: string) => {
    setSavedRecipes(savedRecipes.filter(r => r.id !== id));
  };

  const isAlreadySaved = recipe ? savedRecipes.some(r => r.content === recipe) : false;

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center p-3 bg-emerald-400 rounded-2xl shadow-lg mb-4"
          >
            <ChefHat className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-5xl font-serif font-bold text-stone-900 tracking-tight mb-2">
            FlavorCraft
          </h1>
          <p className="text-stone-500 font-medium">Your AI-powered culinary companion</p>
        </header>

        <AnimatePresence mode="wait">
          {!recipe ? (
            <motion.div 
              key="input-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {/* Left Column: Ingredients */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
                <h2 className="text-xl font-serif font-semibold mb-6 flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-emerald-500" />
                  What's in your pantry?
                </h2>
                
                <form onSubmit={addIngredient} className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={currentIngredient}
                    onChange={(e) => setCurrentIngredient(e.target.value)}
                    placeholder="e.g. Chicken, Spinach, Garlic"
                    className="flex-1 px-4 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  />
                  <button 
                    type="submit"
                    className="p-2 bg-emerald-400 text-white rounded-xl hover:bg-emerald-500 transition-colors"
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 min-h-[100px] content-start">
                  {ingredients.length === 0 && (
                    <p className="text-stone-400 text-sm italic">Add ingredients to get started...</p>
                  )}
                  {ingredients.map((ing, idx) => (
                    <motion.span 
                      key={idx}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-sm font-medium border border-emerald-100"
                    >
                      {ing}
                      <button onClick={() => removeIngredient(idx)} className="hover:text-emerald-800">
                        <X className="w-3 h-3" />
                      </button>
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Right Column: Preferences */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200 flex flex-col gap-6">
                <h2 className="text-xl font-serif font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-500" />
                  Your Preferences
                </h2>

                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-3">Meal Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Breakfast', 'Lunch', 'Dinner'].map(type => (
                      <button
                        key={type}
                        onClick={() => setMealType(type)}
                        className={`py-2 text-sm rounded-xl border transition-all ${
                          mealType === type 
                            ? 'bg-emerald-400 text-white border-emerald-400' 
                            : 'bg-white text-stone-600 border-stone-200 hover:border-emerald-200'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-3">Cooking Time</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['15 mins', '30 mins', '1 hour+'].map(time => (
                      <button
                        key={time}
                        onClick={() => setCookingTime(time)}
                        className={`py-2 text-sm rounded-xl border transition-all ${
                          cookingTime === time 
                            ? 'bg-emerald-400 text-white border-emerald-400' 
                            : 'bg-white text-stone-600 border-stone-200 hover:border-emerald-200'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-3">Dietary Restrictions</label>
                  <div className="flex flex-wrap gap-2">
                    {dietaryOptions.map(option => (
                      <button
                        key={option}
                        onClick={() => toggleDietary(option)}
                        className={`px-3 py-1 text-xs rounded-full border transition-all ${
                          dietary.includes(option)
                            ? 'bg-stone-800 text-white border-stone-800'
                            : 'bg-white text-stone-500 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-4">
                  {error && (
                    <p className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-xl border border-red-100">
                      {error}
                    </p>
                  )}
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full py-4 bg-emerald-400 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-100 hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Crafting Recipe...
                      </>
                    ) : (
                      <>
                        Generate Recipe
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="recipe-display"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 sm:p-12 rounded-[2rem] shadow-xl border border-stone-100 relative overflow-hidden"
            >
              {/* Decorative Background Element */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full -mr-32 -mt-32 opacity-50 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <button 
                    onClick={reset}
                    className="flex items-center gap-2 text-stone-400 hover:text-emerald-400 transition-colors font-medium text-sm"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Start Over
                  </button>
                </div>

                <div className="markdown-body prose prose-stone max-w-none">
                  <ReactMarkdown>{recipe}</ReactMarkdown>
                </div>

                <div className="mt-12 pt-8 border-t border-stone-100 flex flex-wrap justify-center gap-4">
                  <button 
                    onClick={() => window.print()}
                    className="px-8 py-3 bg-stone-100 text-stone-700 rounded-xl font-semibold hover:bg-stone-200 transition-all flex items-center gap-2"
                  >
                    Print Recipe
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={isAlreadySaved}
                    className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                      isAlreadySaved 
                        ? 'bg-emerald-50 text-emerald-600 cursor-default' 
                        : 'bg-emerald-400 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-100'
                    }`}
                  >
                    {isAlreadySaved ? (
                      <>
                        <BookmarkCheck className="w-5 h-5" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-5 h-5" />
                        Save Recipe
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved Recipes Section */}
        <div className="mt-12">
          <button 
            onClick={() => setShowSaved(!showSaved)}
            className="flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors mx-auto font-semibold"
          >
            <History className="w-5 h-5" />
            {showSaved ? 'Hide Saved Recipes' : 'Show Saved Recipes'}
            {showSaved ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <AnimatePresence>
            {showSaved && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                  {savedRecipes.length === 0 ? (
                    <p className="col-span-full text-center text-stone-400 italic py-8">No saved recipes yet.</p>
                  ) : (
                    savedRecipes.map(saved => (
                      <motion.div 
                        key={saved.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:border-emerald-200 transition-all group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-serif font-bold text-stone-800 line-clamp-1">{saved.title}</h3>
                          <button 
                            onClick={() => deleteSaved(saved.id)}
                            className="text-stone-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-stone-400 mb-4">{saved.date}</p>
                        <button 
                          onClick={() => {
                            setRecipe(saved.content);
                            setShowSaved(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                          View Recipe <ArrowRight className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-stone-400 text-sm">
          <p>© 2026 FlavorCraft AI • Powered by Gemini</p>
        </footer>
      </div>
    </div>
  );
}
