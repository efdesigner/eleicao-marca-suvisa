import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkEligibility, submitVote } from '../services/api';
import './VotingPage.css';

export default function VotingPage() {
  const navigate = useNavigate();
  const [rg, setRg] = useState('');
  const [step, setStep] = useState<'input' | 'vote'>('input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<'A' | 'B' | null>(null);

  const handleCheckRG = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await checkEligibility(rg);

      if (!result.eligible) {
        setError('RG não elegível para esta votação.');
        setLoading(false);
        return;
      }

      if (result.alreadyVoted) {
        setError('Você já votou.');
        setLoading(false);
        setTimeout(() => navigate('/resultado'), 2000);
        return;
      }

      setStep('vote');
    } catch (err: any) {
      setError(err.message || 'Erro ao verificar RG. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedBrand) return;

    setLoading(true);
    setError('');

    try {
      await submitVote(rg, selectedBrand);
      navigate('/resultado');
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar voto. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="voting-page">
      <div className="container">
        <header className="voting-header">
          <h1>Sistema de Votação</h1>
          <p>Escolha sua marca preferida</p>
        </header>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {step === 'input' && (
          <div className="voting-card card">
            <form onSubmit={handleCheckRG}>
              <div className="form-group">
                <label htmlFor="rg">Digite seu RG</label>
                <input
                  id="rg"
                  type="text"
                  className="input"
                  placeholder="Ex: 12.345.678-9"
                  value={rg}
                  onChange={(e) => setRg(e.target.value)}
                  disabled={loading}
                  autoFocus
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !rg.trim()}
              >
                {loading ? 'Verificando...' : 'Validar e continuar'}
              </button>
            </form>

            <div className="privacy-notice">
              <p>
                🔒 O RG é usado apenas para verificação de elegibilidade e não é
                armazenado em texto legível.
              </p>
            </div>
          </div>
        )}

        {step === 'vote' && (
          <div className="brands-container">
            <h2 className="text-center mb-3">Escolha sua marca</h2>
            
            <div className="brands-grid">
              <div
                className={`brand-card card ${selectedBrand === 'A' ? 'selected' : ''}`}
                onClick={() => setSelectedBrand('A')}
              >
                <div className="brand-image">
                  <img src="/img/marcaA.png" alt="Marca A" />
                </div>
                <h3>Marca A</h3>
              </div>

              <div
                className={`brand-card card ${selectedBrand === 'B' ? 'selected' : ''}`}
                onClick={() => setSelectedBrand('B')}
              >
                <div className="brand-image">
                  <img src="/img/marcaB.png" alt="Marca B" />
                </div>
                <h3>Marca B</h3>
              </div>
            </div>

            <div className="vote-actions">
              <button
                className="btn btn-outline"
                onClick={() => {
                  setStep('input');
                  setSelectedBrand(null);
                }}
                disabled={loading}
              >
                Voltar
              </button>
              <button
                className="btn btn-primary"
                onClick={handleVote}
                disabled={loading || !selectedBrand}
              >
                {loading ? 'Registrando...' : 'Confirmar voto'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

