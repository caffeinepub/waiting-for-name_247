export default function App() {
  return (
    <div
      style={{
        fontFamily: "sans-serif",
        maxWidth: 600,
        margin: "80px auto",
        padding: "0 24px",
      }}
    >
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
        Online Quiz Platform
      </h1>
      <p style={{ color: "#6b7280", marginBottom: 24 }}>
        This workspace contains the FastAPI + Next.js source code for the Online
        Quiz Platform assessment. Download the source code to run it locally.
      </p>
      <div
        style={{
          background: "#f3f4f6",
          borderRadius: 8,
          padding: 20,
          fontSize: 14,
          lineHeight: 1.7,
        }}
      >
        <strong>Quick start:</strong>
        <pre style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
          {`# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (separate terminal)
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev`}
        </pre>
      </div>
    </div>
  );
}
