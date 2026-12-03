import { useState } from 'react';
import { Mic, Square, Plus, Sparkles } from 'lucide-react';
import { todayISO, nowLabel } from '@/utils/fluxoUtils';
import { parseExpenseText, parseMultipleExpenses } from '@/utils/expenseParser';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';

export default function QuickExpenseForm({ onAgregarGastos }) {
  const [input, setInput] = useState('');

  const { listening, error, setError, toggle } = useSpeechRecognition({
    lang: 'es-AR',
    onTranscript: (transcript, setVoiceError) => {
      const parsed = parseExpenseText(transcript);
      if (parsed) {
        setInput(`${parsed.monto} ${parsed.descripcion}`);
        setVoiceError('');
      } else {
        setVoiceError(`Decí un monto (escuché: "${transcript}")`);
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const { gastos, total } = parseMultipleExpenses(input, {
      fecha: nowLabel(),
      fechaISO: todayISO(),
    });

    if (gastos.length === 0) return;

    onAgregarGastos(gastos, total);
    setInput('');
    setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="card quick-expense-card">
      <div className="quick-expense-header">
        <div className="quick-expense-title-group">
          <h3 className="card-title">Anotar gasto rápido</h3>
        </div>
        <span className="quick-expense-hint">
          <Sparkles size={12} strokeWidth={2.4} />
          15mil, 3500 café
        </span>
      </div>

      <div className={`quick-expense-bar ${listening ? 'is-listening' : ''}`}>
        <button
          type="button"
          className={`quick-mic-btn ${listening ? 'is-active' : ''}`}
          onClick={toggle}
          title={listening ? 'Detener dictado' : 'Dictar gasto por voz'}
          aria-label={listening ? 'Detener dictado' : 'Dictar gasto por voz'}
        >
          {listening ? <Square size={14} strokeWidth={2.6} /> : <Mic size={18} strokeWidth={2.3} />}
        </button>

        <input
          type="text"
          className="quick-expense-input"
          placeholder={
            listening
              ? 'Escuchando… ej: "15 mil" o "15 mil nafta"'
              : 'Monto o concepto (ej: 15mil, 3500 café)'
          }
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError('');
          }}
        />

        <button
          type="submit"
          className="quick-submit-btn"
          disabled={!input.trim()}
        >
          <Plus size={16} strokeWidth={2.6} />
          <span>Anotar</span>
        </button>
      </div>

      {error && (
        <p className="quick-voice-feedback" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}