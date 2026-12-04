import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { certificateService } from '../../services/certificateService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { Award, ExternalLink, Printer } from 'lucide-react';

const StudentCertificatesPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCert, setActiveCert] = useState(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const res = await certificateService.getMyCertificates();
        setCertificates(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--accent-cyan)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: '0.35rem',
          }}
        >
          ACADEMIC RECOGNITION
        </div>
        <h1>My Certificates & Awards</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Official verified certificates of achievement, merit, and active academic participation.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Retrieving verified academic certificates..." />
      ) : certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No Certificates Issued Yet"
          description="Attend symposiums, complete hackathons, and win competitions to earn official certificates from host institutions."
        />
      ) : (
        <div className="grid-2">
          {certificates.map((cert) => (
            <div
              key={cert._id}
              className="card"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span
                  className="badge"
                  style={{
                    backgroundColor:
                      cert.certificateType === 'Winner'
                        ? 'rgba(250, 204, 21, 0.15)'
                        : 'rgba(53, 214, 194, 0.15)',
                    color: cert.certificateType === 'Winner' ? '#facc15' : 'var(--accent-cyan)',
                    border: `1px solid ${
                      cert.certificateType === 'Winner' ? '#facc15' : 'var(--accent-cyan)'
                    }40`,
                  }}
                >
                  {cert.certificateType}
                </span>

                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {cert.certificateId}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                  {cert.title}
                </h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--accent-lime)', marginBottom: '0.5rem' }}>
                  {cert.eventTitle}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Conferred by: <strong>{cert.issuedByInstitution}</strong>
                </div>
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>VERIFICATION:</span>
                <span style={{ color: 'var(--accent-cyan)' }}>{cert.verificationCode}</span>
              </div>

              <button
                onClick={() => setActiveCert(cert)}
                className="btn btn-outline btn-sm"
                style={{ marginTop: 'auto', width: '100%' }}
              >
                <Award size={16} />
                <span>View Full Certificate</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Official Certificate Visual Modal */}
      {activeCert && (
        <Modal
          isOpen={!!activeCert}
          onClose={() => setActiveCert(null)}
          title="Verified Academic Certificate"
          maxWidth="720px"
        >
          <div
            id="certificate-print-area"
            style={{
              padding: '2.5rem',
              backgroundColor: '#080D16',
              border: '4px double var(--accent-cyan)',
              borderRadius: '8px',
              textAlign: 'center',
              position: 'relative',
              boxShadow: '0 0 30px rgba(53, 214, 194, 0.15)',
            }}
          >
            {/* Watermark Seal */}
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--accent-cyan)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}
            >
              EVENTNAVIGATOR • ACADEMIC ATLAS
            </div>

            <h2
              style={{
                fontSize: '1.8rem',
                fontFamily: 'var(--font-heading)',
                color: '#EDF3F8',
                marginBottom: '0.75rem',
                letterSpacing: '0.02em',
              }}
            >
              {activeCert.title}
            </h2>

            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
              This certifies that
            </p>

            <div
              style={{
                fontSize: '1.9rem',
                fontFamily: 'var(--font-heading)',
                color: 'var(--accent-cyan)',
                fontWeight: 700,
                borderBottom: '1px solid rgba(53, 214, 194, 0.4)',
                display: 'inline-block',
                paddingBottom: '0.5rem',
                marginBottom: '1.5rem',
              }}
            >
              {activeCert.studentName}
            </div>

            <p
              style={{
                fontSize: '0.98rem',
                color: '#EDF3F8',
                lineHeight: '1.6',
                maxWidth: '540px',
                margin: '0 auto 2rem auto',
              }}
            >
              has successfully participated in and satisfied all academic requirements for{' '}
              <strong>"{activeCert.eventTitle}"</strong> organized by{' '}
              <strong>{activeCert.issuedByInstitution}</strong>.
            </p>

            {/* Signature & Verification Footnote */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                marginTop: '2.5rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.78rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textAlign: 'left',
              }}
            >
              <div>
                <div>ID: {activeCert.certificateId}</div>
                <div>Code: {activeCert.verificationCode}</div>
                <div>Issue Date: {new Date(activeCert.issueDate).toLocaleDateString()}</div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, color: 'var(--accent-lime)' }}>
                  ACADEMIC JURY SEAL
                </div>
                <div>Digitally Verified Record</div>
              </div>
            </div>
          </div>

          <div
            className="no-print"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '1.5rem',
            }}
          >
            <Link
              to={`/verify-certificate/${activeCert.verificationCode}`}
              className="btn btn-outline btn-sm"
            >
              <ExternalLink size={15} />
              <span>Public Verification Link</span>
            </Link>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handlePrintCertificate} className="btn btn-primary btn-sm">
                <Printer size={16} />
                <span>Print / Save PDF</span>
              </button>
              <button onClick={() => setActiveCert(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default StudentCertificatesPage;
