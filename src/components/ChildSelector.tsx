import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Plus, User, LogOut } from 'lucide-react';
import { Child } from '../lib/db';

interface ChildSelectorProps {
  children: Child[];
  onSelectChild: (child: Child) => void;
  onCreateChild: (name: string, age: number) => Promise<void>;
  onLogout: () => void;
  parentName: string;
}

const AVATARS = ['🦄', '🐻', '🦊', '🐼', '🦁', '🐸', '🐨', '🦋', '🌟', '🚀'];

export function ChildSelector({ children, onSelectChild, onCreateChild, onLogout, parentName }: ChildSelectorProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newChildName && newChildAge) {
      await onCreateChild(newChildName, parseInt(newChildAge));
      setNewChildName('');
      setNewChildAge('');
      setSelectedAvatar(AVATARS[0]);
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-purple-600 mb-2">Bienvenue, {parentName} 👋</h1>
            <p className="text-gray-600">Sélectionnez un profil enfant pour commencer</p>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="size-4 mr-2" />
            Déconnexion
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {children.map((child) => (
            <Card
              key={child.id}
              className="cursor-pointer hover:shadow-lg transition-shadow bg-white"
              onClick={() => onSelectChild(child)}
            >
              <CardHeader className="text-center">
                <div className="text-6xl mb-4">{child.avatar}</div>
                <CardTitle>{child.name}</CardTitle>
                <CardDescription>{child.age} ans</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Accéder au profil
                </Button>
              </CardContent>
            </Card>
          ))}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:shadow-lg transition-shadow border-dashed border-2 bg-white/50">
                <CardHeader className="text-center h-full flex flex-col items-center justify-center">
                  <Plus className="size-16 text-purple-400 mb-4" />
                  <CardTitle className="text-purple-600">Ajouter un enfant</CardTitle>
                  <CardDescription>Créer un nouveau profil</CardDescription>
                </CardHeader>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un profil enfant</DialogTitle>
                <DialogDescription>
                  Ajoutez un nouveau profil pour suivre le développement de votre enfant
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateChild} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="childName">Prénom de l'enfant</Label>
                  <Input
                    id="childName"
                    placeholder="Lucas"
                    value={newChildName}
                    onChange={(e) => setNewChildName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="childAge">Âge</Label>
                  <Input
                    id="childAge"
                    type="number"
                    min="3"
                    max="12"
                    placeholder="7"
                    value={newChildAge}
                    onChange={(e) => setNewChildAge(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Choisir un avatar</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {AVATARS.map((avatar) => (
                      <button
                        key={avatar}
                        type="button"
                        className={`text-3xl p-3 rounded-lg border-2 transition-all ${
                          selectedAvatar === avatar
                            ? 'border-purple-500 bg-purple-50 scale-110'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                        onClick={() => setSelectedAvatar(avatar)}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Créer le profil
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
