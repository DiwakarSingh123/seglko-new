import '../SocialMediaPage.css';

const socialLinks = [
  {
    platform: 'Instagram',
    title: 'Campus Life @ SEG',
    description: 'A glimpse into the vibrant campus life at Saroj Education Group — events, celebrations & more.',
    url: 'https://www.instagram.com/p/Df1C2ADiNcg/?dlrf=bGM4ZXFja284ZzM1',
    color: '#E1306C',
    gradient: 'linear-gradient(135deg, #f9ce34, #ee2a7b, #6228d7)',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 7.2C9.4 7.2 7.2 9.4 7.2 12C7.2 14.6 9.4 16.8 12 16.8C14.6 16.8 16.8 14.6 16.8 12C16.8 9.4 14.6 7.2 12 7.2ZM12 15.1C10.3 15.1 8.9 13.7 8.9 12C8.9 10.3 10.3 8.9 12 8.9C13.7 8.9 15.1 10.3 15.1 12C15.1 13.7 13.7 15.1 12 15.1Z" />
        <path d="M17.2 3.8H6.8C5.1 3.8 3.8 5.1 3.8 6.8V17.2C3.8 18.9 5.1 20.2 6.8 20.2H17.2C18.9 20.2 20.2 18.9 20.2 17.2V6.8C20.2 5.1 18.9 3.8 17.2 3.8ZM18.5 17.2C18.5 17.9 17.9 18.5 17.2 18.5H6.8C6.1 18.5 5.5 17.9 5.5 17.2V6.8C5.5 6.1 6.1 5.5 6.8 5.5H17.2C17.9 5.5 18.5 6.1 18.5 6.8V17.2Z" />
        <circle cx="17.3" cy="6.7" r="1.1" />
      </svg>
    ),
  },
  // Add more links here
];

export default function SocialMediaPage() {
  return (
    <div className="social-page">
      <div className="social-container">

        <header className="social-header">
          <div className="social-header__badge">Connect With Us</div>
          <h1 className="social-title">Our Social Media</h1>
          <p className="social-subtitle">
            Follow Saroj Education Group on social media and stay updated with campus life, events, achievements and more.
          </p>
        </header>

        <div className="social-grid">
          {socialLinks.map((item, i) => (
            <a
              key={i}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
            >
              <div className="social-card__top" style={{ background: item.gradient }}>
                <div className="social-card__icon-wrap">
                  {item.icon}
                </div>
                <div className="social-card__platform-badge">{item.platform}</div>
                <div className="social-card__visit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  Visit
                </div>
              </div>
              <div className="social-card__body">
                <h3 className="social-card__title">{item.title}</h3>
                <p className="social-card__desc">{item.description}</p>
              </div>
            </a>
          ))}
        </div>

      </div>
    </div>
  );
}
