import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container">
            <h2 className="logo">Boulderownia</h2>
            <p>Najlepsze miejsce do wspinaczki w Warszawie!</p>
          </div>
        </section>

        <section className="offer">
          <div className="content-wrapper">
            <div className="container">
              <h2>Nasze usługi</h2>
              <ul>
                <li>Nowoczesna ścianka boulderingowa</li>
                <li>Poziomy trudności od V1 do V13</li>
                <li>Wypożyczalnia sprzętu wspinaczkowego</li>
                <li>Organizacja wydarzeń i zawodów wspinaczkowych</li>
              </ul>
            </div>

            <div className="container">
              <h2>Dostępne karnety</h2>
              <table>
                <thead>
                  <tr>
                    <th>Typ karnetu</th>
                    <th>Cena</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Karnet miesięczny</td>
                    <td>150 zł</td>
                  </tr>
                  <tr>
                    <td>Karnet miesięczny studencki</td>
                    <td>100 zł</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="contact">
          <div className="container">
            <h2>Wpadnij do nas!</h2>
            <p>Adres: ul. Kolorowa 123, Warszawa</p>
            <p>Telefon: +48 123 456 789</p>
            <p>Email: kontakt@boulderownia.pl</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
