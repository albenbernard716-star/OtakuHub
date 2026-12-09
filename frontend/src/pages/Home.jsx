import Header from '../components/home/Header';
import HeroSection from '../components/home/HeroSection';
import FeaturedCollections from '../components/home/FeaturedCollections';
import Newsletter from '../components/home/Newletter';
import Footer from '../components/home/Footer';
import '../components/home/Home.css';

function Home() {
  return (
    <div>
      <Header />
      <main>
        <HeroSection />
        <FeaturedCollections />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}

export default Home;