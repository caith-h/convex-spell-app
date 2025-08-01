import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { SpellList } from "./components/SpellList";
import { SpellForm } from "./components/SpellForm";
import { PlayerManagement } from "./components/PlayerManagement";
import { useState, useEffect } from "react";

export default function App() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const makeFirstUserDM = useMutation(api.users.makeFirstUserDM);
  const seedClasses = useMutation(api.classes.seedDefaultClasses);
  const [activeTab, setActiveTab] = useState("spells");

  useEffect(() => {
    if (loggedInUser) {
      // Try to make first user DM if no DM exists
      if (loggedInUser.role === "player") {
        makeFirstUserDM().catch(() => {
          // Ignore error if DM already exists
        });
      }
      
      // Seed default classes
      seedClasses().catch(() => {
        // Ignore error if classes already exist
      });
    }
  }, [loggedInUser, makeFirstUserDM, seedClasses]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-primary">Spell Grimoire</h2>
          <Authenticated>
            <div className="flex items-center gap-4">
              {loggedInUser?.role === "dm" && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-sm font-medium">
                  DM
                </span>
              )}
              <SignOutButton />
            </div>
          </Authenticated>
        </div>
      </header>

      <Unauthenticated>
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-primary mb-4">Spell Grimoire</h1>
              <p className="text-xl text-secondary">Sign in to access your spells</p>
            </div>
            <SignInForm />
          </div>
        </main>
      </Unauthenticated>

      <Authenticated>
        <nav className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab("spells")}
                className={`py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === "spells"
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Spells
              </button>
              {loggedInUser?.role === "dm" && (
                <>
                  <button
                    onClick={() => setActiveTab("create-spell")}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === "create-spell"
                        ? "border-primary text-primary"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Create Spell
                  </button>
                  <button
                    onClick={() => setActiveTab("players")}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === "players"
                        ? "border-primary text-primary"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Players
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6">
          {activeTab === "spells" && <SpellList />}
          {activeTab === "create-spell" && loggedInUser?.role === "dm" && <SpellForm />}
          {activeTab === "players" && loggedInUser?.role === "dm" && <PlayerManagement />}
        </main>
      </Authenticated>

      <Toaster />
    </div>
  );
}
