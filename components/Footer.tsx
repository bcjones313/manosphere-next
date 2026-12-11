import Link from "next/link";

export function Footer() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <div className="brand">
            THE <span>MANOSPHERE</span>
          </div>

          <div>
            Men. Purpose. Culture. Reality.
          </div>
        </div>

        <div className="footer-navigation">
          <div className="mini-links">
            <Link href="/about">About</Link>
            <Link href="/mission">Mission</Link>
            <Link href="/research">Research</Link>
            <a href="#">Guidelines</a>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Contact</a>
          </div>

          <div className="footer-account-links">
            <Link
              href="/account/delete"
              className="footer-delete-link"
            >
              Delete Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}