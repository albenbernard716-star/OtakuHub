
import './Home.css';
import heroBanner from '../../assets/hero-banner.png';

function HeroSection() {
  return (
    <section className="hero-section">

      <div className="hero-content">
        <p className="hero-tagline">
          ENTER THE WORLD OF ANIME
        </p>

        <h1>
          YOUR UNIVERSE.
          <br />
          YOUR COLLECTION.
        </h1>

        <p className="hero-description">
          Discover anime-inspired streetwear
          made for the true fans.
        </p>

        <div className="hero-buttons">
          <button className="hero-primary-btn">
            SHOP NOW
          </button>

          <button className="hero-secondary-btn">
            EXPLORE COLLECTION
          </button>
        </div>
      </div>

      <div className="hero-image">
        <img src={heroBanner} alt="OtakuHub anime streetwear hoodie" />
      </div>

    </section>
  );
}

export default HeroSection;
