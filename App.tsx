import React, { useState, useEffect } from 'react';
import { Card, Deck, ViewState } from './types';
import StudySession from './components/StudySession';
import AIGenerator from './components/AIGenerator';
import CreateDeck from './components/CreateDeck';
import Button from './components/Button';
import { getDueCards } from './services/srsService';

// Mock Data for initial load
const INITIAL_DECKS: Deck[] = [
  { id: '1', name: 'Network Security', description: 'Ports, Protocols, and Architectures', cardCount: 0 },
  { id: '2', name: 'Web Vulnerabilities', description: 'OWASP Top 10', cardCount: 0 }
];

const INITIAL_CARDS: Card[] = [
    {
        id: 'c1',
        deckId: '1',
        front: 'Port 22',
        back: 'SSH (Secure Shell)',
        createdAt: Date.now(),
        interval: 0, repetition: 0, easeFactor: 2.5, nextReviewDate: Date.now()
    },
    {
        id: 'c2',
        deckId: '1',
        front: 'Port 443',
        back: 'HTTPS (Hypertext Transfer Protocol Secure)',
        createdAt: Date.now(),
        interval: 0, repetition: 0, easeFactor: 2.5, nextReviewDate: Date.now()
    },
    {
        id: 'c3',
        deckId: '2',
        front: 'SQL Injection',
        back: 'A code injection technique used to attack data-driven applications by inserting malicious SQL statements.',
        createdAt: Date.now(),
        interval: 0, repetition: 0, easeFactor: 2.5, nextReviewDate: Date.now()
    }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [decks, setDecks] = useState<Deck[]>(INITIAL_DECKS);
  const [cards, setCards] = useState<Card[]>(INITIAL_CARDS);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load from local storage on mount (Mock implementation, ideally would use useEffect)
  useEffect(() => {
    // In a real app, load localStorage here
    // const savedCards = localStorage.getItem('cards');
    // if (savedCards) setCards(JSON.parse(savedCards));
  }, []);

  // Save to local storage on change
  useEffect(() => {
    // localStorage.setItem('cards', JSON.stringify(cards));
    // localStorage.setItem('decks', JSON.stringify(decks));
    
    // Update deck counts dynamically
    const newDecks = decks.map(d => ({
        ...d,
        cardCount: cards.filter(c => c.deckId === d.id).length
    }));
    // Only update if counts changed to avoid loops, simplified here by not doing it or using a ref
  }, [cards, decks.length]); 

  const handleUpdateCard = (updatedCard: Card) => {
    setCards(prev => prev.map(c => c.id === updatedCard.id ? updatedCard : c));
  };

  const startStudy = (deckId?: string) => {
    if (deckId) setActiveDeckId(deckId);
    else setActiveDeckId(null); // Study all
    setView('STUDY');
  };

  const handleCreateDeck = (name: string, description: string) => {
    const newDeck: Deck = {
        id: Date.now().toString(),
        name,
        description,
        cardCount: 0
    };
    setDecks(prev => [...prev, newDeck]);
    setView('HOME');
  };

  const handleUpdateDeck = (id: string, name: string, description: string) => {
    setDecks(prev => prev.map(d => d.id === id ? { ...d, name, description } : d));
    setEditingDeck(null);
    setView('HOME');
  };

  const handleEditDeck = (e: React.MouseEvent, deck: Deck) => {
      e.stopPropagation();
      setEditingDeck(deck);
      setView('CREATE_DECK');
  };

  const handleDeleteDeck = (e: React.MouseEvent, deckId: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this deck and all its cards? This action cannot be undone.")) {
        setDecks(prev => prev.filter(d => d.id !== deckId));
        setCards(prev => prev.filter(c => c.deckId !== deckId));
        if (activeDeckId === deckId) {
            setActiveDeckId(null);
        }
    }
  };

  const handleCreateCard = (deckId: string, front: string, back: string) => {
    const newCard: Card = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      deckId,
      front,
      back,
      createdAt: Date.now(),
      interval: 0,
      repetition: 0,
      easeFactor: 2.5,
      nextReviewDate: Date.now()
    };
    setCards(prev => [...prev, newCard]);
  };

  const handleCardsGenerated = (newCards: Omit<Card, 'deckId'>[], targetDeckId: string) => {
    let finalDeckId = targetDeckId;
    
    if (!finalDeckId) {
        // Create new deck if none selected
        const newDeck: Deck = {
            id: Date.now().toString(),
            name: 'AI Generated Deck',
            description: `Generated on ${new Date().toLocaleDateString()}`,
            cardCount: newCards.length
        };
        setDecks(prev => [...prev, newDeck]);
        finalDeckId = newDeck.id;
    }

    const cardsWithDeck = newCards.map(c => ({ ...c, deckId: finalDeckId! }));
    setCards(prev => [...prev, ...cardsWithDeck]);
    setView('HOME');
  };

  // --- Views ---

  const renderHome = () => {
    const globalDueCount = getDueCards(cards).length;

    const filteredDecks = decks.filter(deck => 
        deck.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (deck.description && deck.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
      <div className="pb-20">
        <header className="flex justify-between items-center p-6 border-b border-cyber-800 bg-cyber-900/50 backdrop-blur sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-bold tracking-tighter text-gray-100"><span className="text-cyber-accent">CYBER</span>DECK</h1>
            <p className="text-xs text-gray-500 font-mono">STATUS: ONLINE</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => { setEditingDeck(null); setView('CREATE_DECK'); }}>+ Create</Button>
            <Button size="sm" variant="secondary" onClick={() => setView('AI_GENERATOR')}>+ AI Add</Button>
          </div>
        </header>

        <main className="p-6 space-y-8">
          {/* Quick Stats / Global Action */}
          <section className="bg-gradient-to-br from-cyber-800 to-cyber-900 border border-cyber-700 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-accent/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Reviews Due</h2>
            <div className="flex items-end gap-2 mb-6">
                <span className="text-5xl font-mono font-bold text-white">{globalDueCount}</span>
                <span className="text-gray-500 mb-2">cards pending</span>
            </div>
            
            {globalDueCount > 0 ? (
                <Button fullWidth onClick={() => startStudy()} className="shadow-lg shadow-cyber-accent/20">
                    Start Session
                </Button>
            ) : (
                <div className="text-cyber-accent font-medium flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    <span>All Caught Up</span>
                </div>
            )}
          </section>

          {/* Decks Grid */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-bold text-gray-200 flex items-center gap-2">
                    <svg className="w-5 h-5 text-cyber-info" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    Your Decks
                </h3>
                <div className="relative w-full sm:w-64">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Search decks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-cyber-700 rounded-lg leading-5 bg-cyber-800 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyber-accent focus:ring-1 focus:ring-cyber-accent sm:text-sm transition-colors"
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredDecks.length > 0 ? (
                  filteredDecks.map(deck => {
                      const deckDueCount = getDueCards(cards, deck.id).length;
                      const totalCount = cards.filter(c => c.deckId === deck.id).length;
                      return (
                        <div key={deck.id} className="bg-cyber-800 border border-cyber-700 rounded-xl p-5 hover:border-cyber-600 transition-colors flex flex-col cursor-pointer group" onClick={() => startStudy(deck.id)}>
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-semibold text-gray-200 truncate pr-2 flex-1">{deck.name}</h4>
                                <div className="flex items-center gap-1 shrink-0">
                                    {deckDueCount > 0 && (
                                        <span className="bg-cyber-danger/20 text-cyber-danger text-xs font-bold px-2 py-0.5 rounded-full animate-pulse-slow mr-2">
                                            {deckDueCount} DUE
                                        </span>
                                    )}
                                    <button 
                                        onClick={(e) => handleEditDeck(e, deck)}
                                        className="text-gray-500 hover:text-cyber-info hover:bg-cyber-info/10 rounded p-1.5 transition-colors z-10"
                                        title="Edit Deck"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>
                                    <button 
                                        onClick={(e) => handleDeleteDeck(e, deck.id)}
                                        className="text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded p-1.5 transition-colors z-10"
                                        title="Delete Deck"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mb-4 line-clamp-1">{deck.description}</p>
                            <div className="mt-auto flex justify-between items-center pt-3 border-t border-cyber-700/50">
                                <span className="text-xs text-gray-400 font-mono">{totalCount} Cards</span>
                                <Button 
                                    size="sm" 
                                    variant="primary" 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        startStudy(deck.id);
                                    }}
                                >
                                    Study
                                </Button>
                            </div>
                        </div>
                      );
                  })
              ) : (
                  <div className="col-span-full text-center py-12 text-gray-500 border border-dashed border-cyber-700 rounded-xl">
                      <p>No decks found matching "{searchQuery}"</p>
                      <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="mt-2 text-cyber-accent">Clear Search</Button>
                  </div>
              )}
            </div>
          </section>
        </main>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-cyber-900 text-gray-200 font-sans selection:bg-cyber-accent/30 selection:text-white">
      {view === 'HOME' && renderHome()}
      
      {view === 'STUDY' && (
        <div className="h-screen flex flex-col">
            <div className="p-4">
                <Button variant="ghost" size="sm" onClick={() => setView('HOME')}>&larr; Exit Session</Button>
            </div>
            <StudySession 
                dueCards={getDueCards(cards, activeDeckId || undefined)} 
                onUpdateCard={handleUpdateCard}
                onComplete={() => setView('HOME')}
            />
        </div>
      )}

      {view === 'AI_GENERATOR' && (
        <div className="h-screen flex flex-col">
            <div className="p-4">
                 <h1 className="text-center font-mono text-xs text-cyber-accent tracking-widest uppercase">Encryption Node // Generator</h1>
            </div>
            <AIGenerator 
                decks={decks}
                initialDeckId={activeDeckId}
                onCardsGenerated={handleCardsGenerated}
                onCancel={() => setView('HOME')}
            />
        </div>
      )}

      {view === 'CREATE_DECK' && (
        <div className="h-screen flex flex-col">
            <div className="p-4">
                 <h1 className="text-center font-mono text-xs text-cyber-accent tracking-widest uppercase">System Config // {editingDeck ? 'Update' : 'Editor'}</h1>
            </div>
            <CreateDeck 
                decks={decks}
                onCreateDeck={handleCreateDeck}
                onUpdateDeck={handleUpdateDeck}
                onCreateCard={handleCreateCard}
                onCancel={() => { setView('HOME'); setEditingDeck(null); }}
                editDeck={editingDeck}
            />
        </div>
      )}
    </div>
  );
};

export default App;