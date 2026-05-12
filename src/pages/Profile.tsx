import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  deleteDoc,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  Edit,
  Plus,
  X,
  Activity,
  Award,
  User,
  Save,
  PawPrint,
  Sparkles
} from 'lucide-react';

interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: number;
  weight: number;
  joinDate: string;
  ownerId: string;
}

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [showAddPet, setShowAddPet] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);

  const [userInfo, setUserInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    bio: ''
  });

  // Sync pets from Firestore
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'pets'), where('ownerId', '==', user.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const petList = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Pet));
      setPets(petList);
    });

    // Load extra user info
    const loadUserInfo = async () => {
      const infoRef = doc(db, 'userProfiles', user.id);
      const snap = await getDoc(infoRef);
      if (snap.exists()) {
        setUserInfo(prev => ({ ...prev, ...snap.data() }));
      }
    };
    loadUserInfo();

    return () => unsubscribe();
  }, [user]);

  const [newPet, setNewPet] = useState({
    name: '',
    type: 'Dog',
    breed: '',
    age: 0,
    weight: 0
  });

  const handleSaveProfile = async () => {
    if (!user) return;
    await setDoc(doc(db, 'userProfiles', user.id), {
      name: userInfo.name,
      email: userInfo.email,
      phone: userInfo.phone,
      bio: userInfo.bio
    }, { merge: true });
    setIsEditing(false);
  };

  const handleAddPet = async () => {
    if (!user || !newPet.name.trim() || !newPet.breed.trim()) return;

    const petData = {
      name: newPet.name.trim(),
      type: newPet.type,
      breed: newPet.breed.trim(),
      age: newPet.age,
      weight: newPet.weight,
      ownerId: user.id,
      joinDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };

    await addDoc(collection(db, 'pets'), petData);
    setNewPet({ name: '', type: 'Dog', breed: '', age: 0, weight: 0 });
    setShowAddPet(false);
  };

  const handleRemovePet = async (petId: string) => {
    if (window.confirm('Are you sure you want to remove this pet profile?')) {
      await deleteDoc(doc(db, 'pets', petId));
      if (selectedPet?.id === petId) setSelectedPet(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-4xl font-bold text-on-surface mb-2">Profile</h1>
          <p className="text-lg text-on-surface-variant">Manage your account and pet companions</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1 space-y-6">
            <div className="glass-card p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-on-surface">Your Profile</h2>
                <button onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
                  className="p-2 rounded-lg glass-card hover:bg-on-surface/5 transition-all">
                  {isEditing ? <Save className="w-4 h-4 text-primary" /> : <Edit className="w-4 h-4 text-on-surface-variant" />}
                </button>
              </div>

              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-fixed flex items-center justify-center mb-4">
                  <User className="w-10 h-10 text-white" />
                </div>

                {!isEditing ? (
                  <div className="text-center">
                    <p className="text-lg font-bold text-on-surface">{userInfo.name || user?.name || 'Your Name'}</p>
                    <p className="text-sm text-on-surface-variant mt-0.5">{userInfo.email || user?.email || ''}</p>
                    {userInfo.phone && <p className="text-sm text-on-surface-variant mt-0.5">{userInfo.phone}</p>}
                    {userInfo.bio && <p className="text-sm text-on-surface-variant/70 mt-3 italic leading-relaxed">{userInfo.bio}</p>}
                  </div>
                ) : (
                  <div className="w-full space-y-3">
                    <input type="text" value={userInfo.name} onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-on-surface/5 text-on-surface border border-on-surface/10 focus:outline-none focus:border-primary transition-colors"
                      placeholder="Your name" />
                    <input type="email" value={userInfo.email} onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-on-surface/5 text-on-surface border border-on-surface/10 focus:outline-none focus:border-primary transition-colors"
                      placeholder="Email address" />
                    <input type="tel" value={userInfo.phone} onChange={(e) => setUserInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-on-surface/5 text-on-surface border border-on-surface/10 focus:outline-none focus:border-primary transition-colors"
                      placeholder="Phone number" />
                    <textarea value={userInfo.bio} onChange={(e) => setUserInfo(prev => ({ ...prev, bio: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-on-surface/5 text-on-surface border border-on-surface/10 focus:outline-none focus:border-primary transition-colors resize-none"
                      rows={3} placeholder="Short bio" />
                    <button onClick={handleSaveProfile} className="w-full py-2 rounded-xl text-white font-semibold text-sm transition-all hover:shadow-glow bg-gradient-to-r from-primary to-primary-fixed">
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="font-display text-lg font-bold text-on-surface mb-4">Account</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-primary" />
                    <span className="text-sm text-on-surface-variant">Member Since</span>
                  </div>
                  <span className="text-sm font-medium text-on-surface">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    <span className="text-sm text-on-surface-variant">Total Pets</span>
                  </div>
                  <span className="text-sm font-medium text-on-surface">{pets.length}</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2">
            <div className="glass-card p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-on-surface">My Pets</h2>
                <button onClick={() => setShowAddPet(true)}
                  className="px-4 py-2 rounded-xl text-white font-medium text-sm flex items-center gap-2 hover:shadow-glow transition-all bg-gradient-to-r from-primary to-primary-fixed">
                  <Plus className="w-4 h-4" /> Add Pet
                </button>
              </div>

              {pets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <PawPrint className="w-8 h-8 text-primary/60" />
                  </div>
                  <p className="text-on-surface-variant font-medium">No pets added yet</p>
                  <button onClick={() => setShowAddPet(true)}
                    className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white hover:shadow-glow transition-all bg-gradient-to-r from-primary to-primary-fixed">
                    <Sparkles className="w-4 h-4" /> Add Your First Pet
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pets.map((pet, index) => (
                    <motion.div key={pet.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.06 }}
                      onClick={() => setSelectedPet(selectedPet?.id === pet.id ? null : pet)}
                      className={`p-5 rounded-xl cursor-pointer transition-all border ${
                        selectedPet?.id === pet.id ? 'border-primary/40 bg-primary/5' : 'border-outline/30 glass-card hover:bg-on-surface/5'
                      }`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          <PawPrint className="w-6 h-6 text-primary" />
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); handleRemovePet(pet.id); }}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-all">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-base font-bold text-on-surface">{pet.name}</p>
                      <p className="text-sm text-on-surface-variant">{pet.breed} · {pet.type}</p>
                      <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                        <div>
                          <p className="text-on-surface-variant text-xs">Age</p>
                          <p className="font-medium text-on-surface">{pet.age} yrs</p>
                        </div>
                        <div>
                          <p className="text-on-surface-variant text-xs">Weight</p>
                          <p className="font-medium text-on-surface">{pet.weight} kg</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {showAddPet && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            onClick={() => setShowAddPet(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card p-6 rounded-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-xl font-bold text-on-surface">Add New Pet</h3>
                <button onClick={() => setShowAddPet(false)} className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-on-surface/5 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-on-surface mb-1.5">Pet Name *</label>
                  <input type="text" value={newPet.name} onChange={(e) => setNewPet(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-on-surface/5 text-on-surface border border-outline/30 focus:outline-none focus:border-primary transition-colors"
                    placeholder="e.g. Buddy" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-1.5">Type *</label>
                    <select value={newPet.type} onChange={(e) => setNewPet(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-on-surface/5 text-on-surface border border-outline/30 focus:outline-none focus:border-primary transition-colors">
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-1.5">Breed *</label>
                    <input type="text" value={newPet.breed} onChange={(e) => setNewPet(prev => ({ ...prev, breed: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-on-surface/5 text-on-surface border border-outline/30 focus:outline-none focus:border-primary transition-colors"
                      placeholder="e.g. Labrador" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-1.5">Age (years)</label>
                    <input type="number" value={newPet.age || ''} onChange={(e) => setNewPet(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-on-surface/5 text-on-surface border border-outline/30 focus:outline-none focus:border-primary transition-colors"
                      placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-1.5">Weight (kg)</label>
                    <input type="number" value={newPet.weight || ''} onChange={(e) => setNewPet(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-on-surface/5 text-on-surface border border-outline/30 focus:outline-none focus:border-primary transition-colors"
                      placeholder="0.0" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowAddPet(false)} className="flex-1 py-2.5 rounded-xl text-on-surface-variant border border-outline/30 hover:text-on-surface transition-all font-medium text-sm">
                  Cancel
                </button>
                <button onClick={handleAddPet} disabled={!newPet.name.trim() || !newPet.breed.trim()} className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm transition-all hover:shadow-glow disabled:opacity-40 bg-gradient-to-r from-primary to-primary-fixed">
                  Add Pet
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
