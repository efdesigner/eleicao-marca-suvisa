import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getResults } from '../services/api';
import type { ResultsResponse } from '../types';
import './ResultsPage.css';

export default function ResultsPage() {
  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchResults = async () => {
    try {
      const data = await getResults();
      setResults(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar resultados');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();

    // Atualiza resultados a cada 5 segundos
    const interval = setInterval(fetchResults, 5000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="results-page">
        <div className="container">
          <div className="spinner"></div>
          <p className="text-center mt-2">Carregando resultados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-page">
        <div className="container">
          <div className="alert alert-error">{error}</div>
          <div className="text-center mt-3">
            <button onClick={fetchResults} className="btn btn-primary">
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page">
      <div className="container">
        <header className="results-header">
          <h1>Resultados da Votação</h1>
          <p className="live-indicator">
            <span className="pulse"></span>
            Atualização em tempo real
          </p>
        </header>

        {results && (
          <div className="results-content">
            <div className="total-votes card">
              <h2>Total de Votos</h2>
              <p className="total-number">{results.total}</p>
            </div>

            <div className="results-grid">
              <div className="result-card card">
                <div className="result-header">
                  <img src="/img/marcaA.png" alt="Marca A" className="result-logo" />
                  <h3>Marca A</h3>
                </div>
                <div className="result-stats">
                  <p className="vote-count">{results.A} votos</p>
                  <p className="vote-percent">{results.percentA.toFixed(1)}%</p>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill brand-a"
                    style={{ width: `${results.percentA}%` }}
                  ></div>
                </div>
              </div>

              <div className="result-card card">
                <div className="result-header">
                  <img src="/img/marcaB.png" alt="Marca B" className="result-logo" />
                  <h3>Marca B</h3>
                </div>
                <div className="result-stats">
                  <p className="vote-count">{results.B} votos</p>
                  <p className="vote-percent">{results.percentB.toFixed(1)}%</p>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill brand-b"
                    style={{ width: `${results.percentB}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="results-actions">
              <Link to="/" className="btn btn-outline">
                Voltar à votação
              </Link>
              <Link to="/admin" className="btn btn-secondary">
                Painel Admin
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

