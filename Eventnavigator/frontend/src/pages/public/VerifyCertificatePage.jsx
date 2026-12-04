import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { certificateService } from '../../services/certificateService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ShieldCheck, Search, Award, CheckCircle2, AlertCircle, Calendar, Building2 } from 'lucide-react';

const VerifyCertificatePage = () => {
  const { code: urlCode } = useParams();
  const [code, setCode] = useState(urlCode || '');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runVerification = async (lookupCode) => {
    const clean = (lookupCode || '').trim();
    if (!clean) {
      setError('Please enter a Certificate ID or Verification Code.');
      return;
    }

    setLoading(true);
    setError('');
    setCertificate(null);
    setSearched(true);

    try {
      const res = await certificateService.verifyCertificate(clean);
      setCertificate(res.data?.certificate || null);
    } catch (err) {
      setError(err.message || 'Invalid certificate. No matching record found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCode) {
      setCode(urlCode);
      runVerification(urlCode);
    }
  }, [urlCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(code);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '85vh', padding: '4rem 0 6rem 0' }}>
      <div className="container" style={{ maxWidth: '760px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(53, 214, 194, 0.08)',
              border: '1px solid rgba(53, 214, 194, 0.25)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: 'var(--accent-cyan)',
              marginBottom: '1rem',
            }}
          >
            <ShieldCheck size={15} />
            <span>PUBLIC CREDENTIAL VERIFICATION</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.5rem)', marginBottom: '0.75rem' }}>
            Verify Academic Certificate
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Enter a Certificate ID (e.g., <code className="mono">EN-2026-...</code>) or Verification Code (
            <code className="mono">VER-...</code>) to authenticate official EventNavigator credentials.
          </p>
        </div>

        {/* Lookup Form */}
        <form
          onSubmit={handleSubmit}
          className="card"
          style={{
            padding: '1.5rem',
            marginBottom: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '42px', fontFamily: 'var(--font-mono)' }}
              placeholder="Enter Certificate ID or Verification Code..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ height: '44px' }}>
            <ShieldCheck size={17} />
            <span>{loading ? 'Verifying...' : 'Verify Credential'}</span>
          </button>
        </form>

        {loading && <LoadingSpinner text="Querying Academic Atlas credential ledger..." />}

        {!loading && searched && error && (
          <div
            className="card"
            role="alert"
            style={{
              padding: '2rem',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
            }}
          >
            <AlertCircle size={24} color="#f87171" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h3 style={{ fontSize: '1.15rem', color: '#f87171', marginBottom: '0.35rem' }}>
                Verification Failed
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{error}</p>
            </div>
          </div>
        )}

        {!loading && certificate && (
          <div
            id="certificate-print-area"
            className="card"
            style={{
              padding: '2.5rem',
              backgroundColor: '#080D16',
              border: '2px solid var(--accent-cyan)',
              boxShadow: 'var(--shadow-cyan)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: 'var(--accent-lime)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                marginBottom: '1.5rem',
              }}
            >
              <CheckCircle2 size={18} />
              <span>AUTHENTICITY CONFIRMED • VERIFIED DIGITAL RECORD</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.25rem' }}>
              <Award size={32} color="var(--accent-cyan)" />
              <div>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{certificate.title}</h2>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                  {certificate.certificateType} • {certificate.certificateId}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '1.5rem',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.5rem',
                display: 'grid',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  RECIPIENT
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {certificate.studentName}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  ACADEMIC EVENT
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--accent-lime)' }}>
                  {certificate.event?.slug ? (
                    <Link to={`/events/${certificate.event.slug}`} style={{ textDecoration: 'underline' }}>
                      {certificate.eventTitle}
                    </Link>
                  ) : (
                    certificate.eventTitle
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <Building2 size={16} color="var(--accent-cyan)" />
                  <span>Issued by: {certificate.issuedByInstitution}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <Calendar size={16} color="var(--accent-lime)" />
                  <span>Issued on: {new Date(certificate.issueDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <span>VERIFICATION CODE: {certificate.verificationCode}</span>
              <span>EVENTNAVIGATOR ACADEMIC ATLAS</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyCertificatePage;
