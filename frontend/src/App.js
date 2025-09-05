import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PromptTransformer from "./components/PromptTransformer";
import { Toaster } from "./components/ui/toaster";

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PromptTransformer />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
