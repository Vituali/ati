import './Footer.css'
import moonflareLogo from '../../assets/moonflare-2-logo-nome.svg'

const Footer = () => {
  return (
    <footer className="footer">
      <img
        src={moonflareLogo}
        alt="Moonflare"
        width={200}
        height="auto"
      />
    </footer>
  )
}

export default Footer
