import SocialLinks from './SocialLinks'
import profilePhoto from '../../71RP-kGPKoL._AC_UF894,1000_QL80_.jpg'

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-profile">
        <div className="profile-photo">
          <img src={profilePhoto} alt="" />
        </div>
        <div>
          <h1 tabIndex={-1}>Saw Yan Naing</h1>
          <SocialLinks />
        </div>
      </div>
      <div className="header-contact">
        <a href="mailto:synwill7777@gmail.com">synwill7777@gmail.com</a>
        <a href="mailto:willsyn77@gmail.com">willsyn77@gmail.com</a>
      </div>
      <div className="header-resumes">
        <a href={`${import.meta.env.BASE_URL}resumes/Naing.Saw.Resume.FS.pdf`} download>
          Download Full Stack Résumé
        </a>
        <a href={`${import.meta.env.BASE_URL}resumes/Naing.Saw.Resume.BE.pdf`} download>
          Download Backend Résumé
        </a>
      </div>
    </header>
  )
}
