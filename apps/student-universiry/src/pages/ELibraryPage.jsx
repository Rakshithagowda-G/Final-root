import React, { useState, useEffect } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import {
  getLibraryBooks,
  getLibraryNewArrivals,
  downloadBookPdf,
  getNoteSubjects,
  getNoteChapters,
  getChapterNotes,
  downloadNote
} from '../lib/api';
import {
  Loader2,
  AlertCircle,
  Book,
  ChevronRight,
  ChevronDown,
  FileText,
  Download,
  Library,
  GraduationCap
} from 'lucide-react';

function ELibraryPage() {
  const { darkMode } = useDarkMode();
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' or 'books'

  // Books State
  const [allBooks, setAllBooks] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);

  // Notes State
  const [noteSubjects, setNoteSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [expandedChapter, setExpandedChapter] = useState(null);
  const [chapterNotes, setChapterNotes] = useState({}); // Map: chapterName -> notes[]
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);

  const [error, setError] = useState(null);

  // Initial Load
  useEffect(() => {
    if (activeTab === 'notes') {
      fetchNoteSubjects();
    } else {
      fetchLibraryBooks();
    }
  }, [activeTab]);

  const fetchNoteSubjects = async () => {
    try {
      setLoadingNotes(true);
      const response = await getNoteSubjects();
      if (response && response.success) {
        setNoteSubjects(response.data);
      }
    } catch (err) {
      console.error('Error fetching subjects:', err);
      setError('Failed to load subjects');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchLibraryBooks = async () => {
    try {
      setLoadingBooks(true);
      const [booksData, newArrivalsData] = await Promise.all([
        getLibraryBooks('university'),
        getLibraryNewArrivals('university')
      ]);
      setAllBooks(Array.isArray(booksData) ? booksData : []);
      setNewArrivals(Array.isArray(newArrivalsData) ? newArrivalsData : []);
    } catch (err) {
      console.error('Error fetching books:', err);
      // Don't block whole UI for books error if just switching tabs
    } finally {
      setLoadingBooks(false);
    }
  };

  const handleSubjectClick = async (subject) => {
    setSelectedSubject(subject);
    setChapters([]);
    setExpandedChapter(null);
    setChapterNotes({});

    try {
      setLoadingChapters(true);
      const response = await getNoteChapters(subject._id);
      if (response && response.success) {
        setChapters(response.data); // List of strings (chapter names)
      }
    } catch (err) {
      console.error('Error fetching chapters:', err);
      setError('Failed to load chapters');
    } finally {
      setLoadingChapters(false);
    }
  };

  const handleChapterClick = async (chapterName) => {
    if (expandedChapter === chapterName) {
      setExpandedChapter(null);
      return;
    }

    setExpandedChapter(chapterName);

    if (!chapterNotes[chapterName]) {
      try {
        const response = await getChapterNotes(chapterName, selectedSubject._id);
        if (response && response.success) {
          setChapterNotes(prev => ({
            ...prev,
            [chapterName]: response.data
          }));
        }
      } catch (err) {
        console.error('Error fetching notes:', err);
      }
    }
  };

  const handleDownloadNote = async (noteId, e) => {
    e.stopPropagation();
    try {
      const response = await downloadNote(noteId);
      if (response && response.success && response.data.fileUrl) {
        window.open(response.data.fileUrl, '_blank');
      } else {
        // Fallback or error
        alert('Download link not found');
      }
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download note');
    }
  };

  const renderBookCard = (book, index, keyPrefix) => (
    <article
      className="book-card max-w-[180px] mx-auto w-full cursor-pointer hover:opacity-80 transition-opacity"
      key={`${keyPrefix}-${book.bookId}-${index}`}
      onClick={() => downloadBookPdf(book.bookId)} // Simplified for demo
    >
      <div className="book-cover mb-2 sm:mb-3">
        <img
          src={book.coverImage || '/img/book1.png'}
          alt={book.title}
          loading="lazy"
          className="w-full aspect-[3/4] object-cover rounded-md"
          onError={(e) => { e.target.src = '/img/book1.png'; }}
        />
      </div>
      <p className="book-title text-sm sm:text-base font-bold text-gray-800 mb-1 line-clamp-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
        {book.title}
      </p>
      <p className="book-author text-xs sm:text-sm text-gray-500" style={{ fontFamily: 'Poppins, sans-serif' }}>
        {book.author || book.subject}
      </p>
    </article>
  );

  return (
    <PageWithSidebar>
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-6">
        <div
          className={`w-full h-full rounded-xl shadow-lg flex flex-col overflow-hidden relative ${!darkMode ? 'bg-slate-50' : ''}`}
          style={darkMode ? {
            backgroundImage: "url('/img/body-background.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          } : {}}
        >
          <DashboardNavbar />

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 relative scrollbar-hide">
            {/* Tab Switcher */}
            <div className="flex space-x-4 mb-8">
              <button
                onClick={() => { setActiveTab('notes'); setSelectedSubject(null); setError(null); }}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all shadow-sm ${activeTab === 'notes'
                  ? 'bg-blue-600 text-white shadow-blue-200'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <GraduationCap size={20} />
                Class Notes
              </button>
              <button
                onClick={() => { setActiveTab('books'); setError(null); }}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all shadow-sm ${activeTab === 'books'
                  ? 'bg-blue-600 text-white shadow-blue-200'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <Library size={20} />
                Digital Library
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-xl flex items-center gap-3">
                <AlertCircle />
                {error}
              </div>
            )}

            {/* CLASS NOTES VIEW */}
            {activeTab === 'notes' && (
              <div className="space-y-6">
                {!selectedSubject ? (
                  // SUBJECTS GRID
                  loadingNotes ? (
                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>
                  ) : noteSubjects.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                      <FileText size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No subjects found for your class</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {noteSubjects.map((subject) => (
                        <div
                          key={subject._id}
                          onClick={() => handleSubjectClick(subject)}
                          className={`rounded-[32px] overflow-hidden flex flex-col transition-all duration-300 border hover:scale-[1.02] hover:shadow-xl cursor-pointer ${darkMode
                              ? 'bg-[#111c44] border-gray-800 shadow-[0_15px_30px_rgba(0,0,0,0.3)]'
                              : 'bg-white border-slate-100 shadow-[0_15px_30px_rgba(15,23,42,0.08)]'
                            }`}
                        >
                          {/* Visual Header - Modern Gradient Placeholder */}
                          <div
                            className={`h-32 w-full relative overflow-hidden bg-gradient-to-br transition-opacity group-hover:opacity-90 ${darkMode ? 'from-blue-900 to-[#111c44]' : 'from-blue-500 to-indigo-600'
                              }`}
                          >
                            <div className="absolute inset-0 flex items-center justify-center opacity-20">
                              <span className="text-8xl font-black text-white">{subject.name.charAt(0)}</span>
                            </div>
                            <div className="absolute bottom-4 left-5">
                              <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest border border-white/20">
                                Core Subject
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col gap-2 px-5 py-4">
                            <p className={`text-[10px] uppercase tracking-wider font-bold ${darkMode ? 'text-blue-400' : 'text-slate-500'}`}>
                              LMS Notes
                            </p>
                            <h3 className={`text-base font-semibold leading-snug line-clamp-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {subject.name}
                            </h3>
                            <div className="mt-auto pt-2">
                              <div className="inline-flex w-full justify-center rounded-full bg-[#1D8CF8] text-white text-sm font-semibold py-2 shadow-[0_10px_20px_rgba(29,140,248,0.25)] hover:bg-[#1A7FE6] transition-colors">
                                View Notes
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  // CHAPTERS LIST (Accordion)
                  <div className="max-w-4xl mx-auto">
                    <button
                      onClick={() => setSelectedSubject(null)}
                      className="flex items-center text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors"
                    >
                      <ChevronRight className="rotate-180 mr-1" size={16} />
                      Back to Subjects
                    </button>

                    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        <Book size={24} />
                      </div>
                      {selectedSubject.name}
                    </h2>

                    {loadingChapters ? (
                      <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>
                    ) : chapters.length === 0 ? (
                      <div className="text-center py-10 bg-white rounded-2xl shadow-sm">
                        <p className="text-gray-500">No chapters found for this subject</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chapters.map((chapterName, idx) => (
                          <div key={idx} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                            <button
                              onClick={() => handleChapterClick(chapterName)}
                              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left"
                            >
                              <span className="font-semibold text-gray-800 text-lg">{chapterName}</span>
                              {expandedChapter === chapterName ? <ChevronDown className="text-blue-500" /> : <ChevronRight className="text-gray-400" />}
                            </button>

                            {/* EXPANDED CONTENT (NOTES) */}
                            {expandedChapter === chapterName && (
                              <div className="bg-gray-50 p-5 border-t border-gray-100 animate-fade-in">
                                {chapterNotes[chapterName] ? (
                                  chapterNotes[chapterName].length > 0 ? (
                                    <div className="space-y-3">
                                      {chapterNotes[chapterName].map(note => (
                                        <div key={note._id} className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between hover:shadow-md transition-shadow">
                                          <div className="flex items-center gap-4">
                                            <div className="p-3 bg-red-50 text-red-500 rounded-lg">
                                              <FileText size={20} />
                                            </div>
                                            <div>
                                              <h4 className="font-medium text-gray-800">{note.title}</h4>
                                              <p className="text-xs text-gray-500 mt-0.5">{new Date(note.createdAt).toLocaleDateString()} • {note.description || 'PDF Document'}</p>
                                            </div>
                                          </div>
                                          <button
                                            onClick={(e) => handleDownloadNote(note._id, e)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                            title="Download PDF"
                                          >
                                            <Download size={20} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-gray-500 text-center py-4 text-sm">No notes available in this chapter</p>
                                  )
                                ) : (
                                  <div className="flex justify-center py-4"><Loader2 className="animate-spin text-gray-400" /></div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* BOOKS VIEW (Existing Logic) */}
            {activeTab === 'books' && (
              <div className="library-page animate-fade-in">
                {loadingBooks ? (
                  <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>
                ) : (
                  <>
                    <section className="mb-8">
                      <h2 className="text-xl font-bold text-gray-800 mb-4 font-poppins">New uploads</h2>
                      {newArrivals.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                          {newArrivals.map((book, index) => renderBookCard(book, index, 'new'))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">No new arrivals available</p>
                      )}
                    </section>

                    <section className="mb-8">
                      <h2 className="text-xl font-bold text-gray-800 mb-4 font-poppins">All Books</h2>
                      {allBooks.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                          {allBooks.map((book, index) => renderBookCard(book, index, 'all'))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">No books available</p>
                      )}
                    </section>
                  </>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      <style>{`
        .font-poppins { font-family: 'Poppins', sans-serif; }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </PageWithSidebar>
  );
}

export default ELibraryPage;
