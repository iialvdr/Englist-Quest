import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Volume2, Type, RotateCcw, AlertTriangle, LogOut, LogIn, User, Edit2 } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { useSoundManager } from '@/hooks/useSoundManager';
import { useAuth } from '@/context/AuthContext';

export default function Settings() {
  const { state, updateSettings, goBack, resetProgress, dispatch } = useGame();
  const { playSound } = useSoundManager();
  const { user, username, signOut, updateUsername } = useAuth();
  const { settings } = state;
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [usernameError, setUsernameError] = useState('');

  const handleSaveUsername = async () => {
    setUsernameError('');
    if (!newUsername.trim() || newUsername === username) {
      setIsEditingUsername(false);
      return;
    }
    playSound('click');
    setIsUpdating(true);
    const { error } = await updateUsername(newUsername.trim());
    if (error) {
      setUsernameError(error);
      setIsUpdating(false);
      return;
    }
    setIsUpdating(false);
    setIsEditingUsername(false);
  };

  const updateSetting = <K extends keyof typeof settings>(key: K, value: typeof settings[K]) => {
    playSound('click');
    updateSettings({ [key]: value });
  };

  const handleReset = () => {
    playSound('error');
    resetProgress();
    localStorage.removeItem('english_quest_save');
    setShowResetConfirm(false);
    goBack();
  };

  const handleLogout = async () => {
    playSound('click');
    await signOut();
    dispatch({ type: 'RESET_PROGRESS' });
    localStorage.removeItem('english_quest_save');
    localStorage.removeItem('english_quest_guest');
    setShowLogoutConfirm(false);
    // Use window.history to clear state and go to title
    window.history.replaceState({ screen: 'title' }, '', '#title');
    dispatch({ type: 'SET_SCREEN', screen: 'title' });
  };

  return (
    <div className="relative min-h-screen bg-[#2B203C] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2B203C] via-white/5 to-[#2B203C]" />

      <div className="relative z-10 min-h-screen p-4 md:p-8 flex flex-col items-center max-w-7xl mx-auto w-full">
        <div className="w-full">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => {
                playSound('click');
                goBack();
              }}
              className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white">Settings</h1>
              <p className="text-white/50 text-sm">Customize your experience</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start pb-12">
          {/* Audio Section */}
          <motion.div
            className="glass-panel rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Volume2 className="w-5 h-5 text-[#00E5FF]" />
              <h2 className="text-white font-bold">Audio</h2>
            </div>

            {/* Music Volume */}
            <div className="mb-4">
              <div className="flex justify-between mb-2">
                <label className="text-white/70 text-sm">Music Volume</label>
                <span className="text-white/50 text-sm">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.musicVolume * 100}
                onChange={(e) => updateSetting('musicVolume', Number(e.target.value) / 100)}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
              />
            </div>

            {/* SFX Volume */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-white/70 text-sm">Sound Effects</label>
                <span className="text-white/50 text-sm">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.sfxVolume * 100}
                onChange={(e) => updateSetting('sfxVolume', Number(e.target.value) / 100)}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer accent-[#00E5FF]"
              />
            </div>
          </motion.div>

          {/* Text Section */}
          <motion.div
            className="glass-panel rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Type className="w-5 h-5 text-[#9B4DCA]" />
              <h2 className="text-white font-bold">Text</h2>
            </div>

            {/* Text Speed */}
            <div className="mb-4">
              <label className="text-white/70 text-sm mb-2 block">Text Speed</label>
              <div className="flex gap-2">
                {(['slow', 'normal', 'fast', 'instant'] as const).map(speed => (
                  <button
                    key={speed}
                    onClick={() => updateSetting('textSpeed', speed)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      settings.textSpeed === speed
                        ? 'bg-[#9B4DCA] text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    {speed.charAt(0).toUpperCase() + speed.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size */}
            <div>
              <label className="text-white/70 text-sm mb-2 block">Font Size</label>
              <div className="flex gap-2">
                {(['small', 'medium', 'large'] as const).map(size => (
                  <button
                    key={size}
                    onClick={() => updateSetting('fontSize', size)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      settings.fontSize === size
                        ? 'bg-[#9B4DCA] text-white'
                        : 'bg-white/10 text-white/60 hover:bg-white/20'
                    }`}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>



          {/* Accessibility */}
          <motion.div
            className="glass-panel rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-white font-bold mb-4">Accessibility</h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-white/70 text-sm">Dyslexia Friendly Font</label>
                <button
                  onClick={() => updateSetting('dyslexiaFont', !settings.dyslexiaFont)}
                  className={`w-12 h-6 rounded-full transition-all ${
                    settings.dyslexiaFont ? 'bg-[#9B4DCA]' : 'bg-white/20'
                  }`}
                >
                  <motion.div
                    className="w-5 h-5 bg-white rounded-full mx-0.5"
                    animate={{ x: settings.dyslexiaFont ? 24 : 0 }}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-white/70 text-sm">Reduced Motion</label>
                <button
                  onClick={() => updateSetting('reducedMotion', !settings.reducedMotion)}
                  className={`w-12 h-6 rounded-full transition-all ${
                    settings.reducedMotion ? 'bg-[#9B4DCA]' : 'bg-white/20'
                  }`}
                >
                  <motion.div
                    className="w-5 h-5 bg-white rounded-full mx-0.5"
                    animate={{ x: settings.reducedMotion ? 24 : 0 }}
                  />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Account Section */}
          <motion.div
            className="glass-panel rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-[#00E5FF]" />
              <h2 className="text-white font-bold">Account</h2>
            </div>
            
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-white/70 text-sm mb-1">Logged in as</p>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-semibold">{username}</p>
                    <button 
                      onClick={() => { 
                        setNewUsername(username); 
                        setIsEditingUsername(true); 
                      }}
                      className="p-1 text-white/50 hover:text-white transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => {
                    playSound('click');
                    setShowLogoutConfirm(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Not logged in</p>
                  <p className="text-white/50 text-xs">Playing as Guest</p>
                </div>
                <button
                  onClick={() => {
                    playSound('click');
                    localStorage.removeItem('english_quest_guest');
                    localStorage.removeItem('english_quest_save');
                    window.location.reload();
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] hover:bg-[#00E5FF]/30 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </button>
              </div>
            )}
          </motion.div>

          {/* Reset Progress */}
          <motion.div
            className="glass-panel rounded-2xl p-6 border-red-500/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-red-400 font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Danger Zone
            </h2>

            <button
              onClick={() => {
                playSound('click');
                setShowResetConfirm(true);
              }}
              className="w-full py-3 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Progress
            </button>
          </motion.div>
          </div>
        </div>
      </div>

      {/* Popups */}
      <AnimatePresence>
        {/* Username Edit Modal */}
        {isEditingUsername && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-panel p-8 rounded-3xl w-full max-w-md"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <h2 className="text-2xl font-bold text-white mb-2">Change Username</h2>
              <p className="text-white/60 mb-6 text-sm">Enter a new username for your account.</p>
              
              <div className="mb-6">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className={`w-full bg-black/30 border-2 ${usernameError ? 'border-red-500' : 'border-white/20'} rounded-xl px-4 py-3 text-white focus:border-[#00E5FF] focus:outline-none transition-colors`}
                  placeholder="New username"
                  autoFocus
                  disabled={isUpdating}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveUsername();
                    if (e.key === 'Escape') setIsEditingUsername(false);
                  }}
                />
                {usernameError && (
                  <p className="text-red-400 text-sm mt-2">{usernameError}</p>
                )}
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditingUsername(false)}
                  disabled={isUpdating}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveUsername}
                  disabled={isUpdating}
                  className="flex-1 py-3 rounded-xl bg-[#00E5FF] text-[#2B203C] font-bold hover:bg-[#00E5FF]/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Reset Confirm Modal */}
        {showResetConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-panel p-8 rounded-3xl w-full max-w-md border-red-500/30"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 text-center">Reset All Progress</h2>
              <p className="text-white/60 mb-2 text-center text-sm">This will permanently delete all your progress, scores, achievements, and items.</p>
              <p className="text-red-400 font-semibold mb-8 text-center text-sm">This action cannot be undone!</p>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    playSound('click');
                    setShowResetConfirm(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all"
                >
                  Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Logout Modal */}
        {showLogoutConfirm && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-panel p-8 rounded-3xl w-full max-w-md border-red-500/30"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <LogOut className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 text-center">Logout</h2>
              <p className="text-white/60 mb-8 text-center text-sm">Are you sure you want to log out of your account?</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    playSound('click');
                    setShowLogoutConfirm(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
