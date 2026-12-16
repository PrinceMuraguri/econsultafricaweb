import { Link } from "react-router-dom";
import logo from "@/assets/econsult-africa-logo.png";
import { courses } from "@/data/courses";

const footerLinks = [
  {
    title: "Our Courses",
    links: courses.map((course) => ({ label: course.name, href: course.path })),
  },
  {
    title: "Econsult",
    links: [
      { label: "Home", href: "/" },
      { label: "All Courses", href: "/courses" },
      { label: "About Econsult", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Economic Intelligence",
    links: [
      { label: "Economic Intelligence", href: "/economic-intelligence" },
      { label: "Insights & Media", href: "/insights" },
      { label: "Forecast Arena", href: "/forecast-arena" },
      { label: "Polls", href: "/polls" },
      { label: "Reports & Briefs", href: "/intelligence-marketplace" },
      { label: "Kenya 2026 Outlook", href: "/kenya-2026" },
    ],
  },
];

const socialLinks = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/econsultafrica/" },
  { label: "X", href: "https://x.com/EconsultAfrica" },
  { label: "Instagram", href: "https://www.instagram.com/econsultafrica/" },
  { label: "TikTok", href: "https://www.tiktok.com/@econsultafrica" },
];

const Footer = () => {
  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="container-page py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="sm:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt="Econsult Africa" className="h-14 w-auto" />
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs leading-relaxed">
              Econsult Africa is an Intelligence Marketplace developing digital educational products and self-paced learning experiences.
            </p>
            <div className="mt-6 flex gap-4">
              {socialLinks.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer"
                  className="text-xs font-medium text-muted-foreground hover:text-accent transition-colors">
                  {social.label}
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">info@econsult.africa</p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="font-display font-semibold text-sm text-foreground mb-4">{group.title}</h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="text-sm text-muted-foreground hover:text-accent transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border">
          <p className="text-[10px] text-muted-foreground text-center leading-relaxed mb-6">
            Forecast Arena aggregates users' expectations on economic outcomes for research and insight purposes.
            It is not a trading, betting, or investment platform.{" "}
            <a href="/terms-of-use" className="text-primary underline hover:text-accent">Terms of Use</a>
          </p>
        </div>

        <div className="pt-4 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Econsult Africa. All rights reserved.
          </p>
          <p className="font-mono text-xs text-muted-foreground">Nairobi, Kenya</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
