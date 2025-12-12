import { Suspense } from "react";
import { Game } from "./components/game/Game";
import "@fontsource/inter";

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl text-amber-400 font-bold tracking-widest mb-4">
          ELDEN SURVIVAL
        </div>
        <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 animate-pulse" 
               style={{ width: '70%' }} />
        </div>
        <p className="text-gray-500 mt-4 text-sm tracking-wider">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      <Suspense fallback={<LoadingScreen />}>
        <Game />
      </Suspense>
    </div>
  );
}

export default App;
