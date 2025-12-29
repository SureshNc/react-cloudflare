import React, { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Login from "./Login";

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes (including email verification)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <div style={{ color: "white", fontSize: "1.5rem" }}>Loading...</div>
      </div>
    );
  }

  if (session) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "3rem",
            borderRadius: "12px",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.2)",
            textAlign: "center",
            maxWidth: "500px",
            width: "100%",
          }}
        >
          <h1 style={{ color: "#333", marginBottom: "1.5rem" }}>Welcome!</h1>
          <p style={{ color: "#666", marginBottom: "1rem" }}>
            You are successfully logged in.
          </p>
          <p
            style={{
              color: "#333",
              fontWeight: "500",
              marginBottom: "2rem",
              wordBreak: "break-all",
            }}
          >
            Email: {session.user.email}
          </p>
          <button
            onClick={handleSignOut}
            style={{
              width: "100%",
              padding: "0.85rem",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Login />
    </div>
  );
}

export default App;
