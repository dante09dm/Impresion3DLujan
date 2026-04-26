import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightOutlined, WhatsAppOutlined } from '@ant-design/icons';
import { MessageDisplay } from '@/components/common';
import { ProductShowcaseGrid } from '@/components/product';
import {
  FEATURED_PRODUCTS,
  SHOP
} from '@/constants/routes';
import {
  BUSINESS_NAME,
  buildWhatsAppLink,
  generalInquiryMessage
} from '@/constants/business';
import {
  useDocumentTitle,
  useFeaturedProducts,
  useScrollTop
} from '@/hooks';

const Home = () => {
  useDocumentTitle(`${BUSINESS_NAME} | Servicio de Impresión 3D en Luján`);
  useScrollTop();

  const {
    featuredProducts,
    fetchFeaturedProducts,
    isLoading: isLoadingFeatured,
    error: errorFeatured
  } = useFeaturedProducts(6);

  const whatsappLink = buildWhatsAppLink(generalInquiryMessage());

  return (
    <main className="content" style={{ paddingTop: '7rem', flexDirection: 'column', padding: '0' }}>
      <div className="home">

        {/* ── Hero ───────────────────────────────────────────────────────── */}
        <section className="hero">
          <div className="hero-content">
            <span className="hero-eyebrow">Servicio local · Retiro en Luján</span>
            <h1 className="hero-title">
              Impresión 3D en<br />
              <span className="highlight">Luján</span>
            </h1>
            <p className="hero-sub">
              Figuras, llaveros, utilitarios y trabajos a medida.
              Elegí del catálogo o mandame tu diseño. Retirás en el día.
            </p>
            <div className="hero-actions">
              <Link to={SHOP} className="btn-primary">
                Ver catálogo &nbsp;<ArrowRightOutlined />
              </Link>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <WhatsAppOutlined />
                Pedir por WhatsApp
              </a>
            </div>

            {/* Stats */}
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-number">24h</span>
                <span className="stat-label">Tiempo promedio</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">PLA</span>
                <span className="stat-label">+ PETG disponibles</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">Luján</span>
                <span className="stat-label">Retiro presencial</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">Custom</span>
                <span className="stat-label">Trabajos a medida</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Productos destacados ────────────────────────────────────────── */}
        <div style={{ padding: '0 8rem' }}>

          <div className="display">
            <div className="display-header">
              <h1>Productos destacados</h1>
              <Link to={FEATURED_PRODUCTS}>Ver todos →</Link>
            </div>
            {(errorFeatured && !isLoadingFeatured) ? (
              <MessageDisplay
                message={errorFeatured}
                action={fetchFeaturedProducts}
                buttonLabel="Reintentar"
              />
            ) : (
              <ProductShowcaseGrid
                products={featuredProducts}
                skeletonCount={6}
              />
            )}
          </div>

          <div className="section-divider" />

          {/* ── Cómo funciona ────────────────────────────────────────────── */}
          <div className="display">
            <div className="display-header">
              <h1>Cómo funciona</h1>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.5rem',
              marginTop: '1.5rem'
            }}>
              <div style={{ padding: '1.5rem', background: '#1a1a1a', borderRadius: '12px' }}>
                <h3 style={{ color: '#ff2442', marginTop: 0 }}>1. Elegí</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                  Mirá el catálogo o contame qué querés imprimir. Mandame una foto o un archivo STL.
                </p>
              </div>
              <div style={{ padding: '1.5rem', background: '#1a1a1a', borderRadius: '12px' }}>
                <h3 style={{ color: '#ff2442', marginTop: 0 }}>2. Confirmamos</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                  Te paso precio, color disponible y tiempo de entrega por WhatsApp.
                </p>
              </div>
              <div style={{ padding: '1.5rem', background: '#1a1a1a', borderRadius: '12px' }}>
                <h3 style={{ color: '#ff2442', marginTop: 0 }}>3. Lo imprimo</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                  Arranco la impresión. Te aviso apenas esté listo.
                </p>
              </div>
              <div style={{ padding: '1.5rem', background: '#1a1a1a', borderRadius: '12px' }}>
                <h3 style={{ color: '#ff2442', marginTop: 0 }}>4. Retirás</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                  Coordinamos retiro en Luján. Pagás efectivo, transferencia o MP al retirar.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
};

export default Home;
