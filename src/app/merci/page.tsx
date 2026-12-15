import Script from "next/script";
import { Button } from "@/components/Button";
import { MerciUserData } from "@/components/MerciUserData";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({
    title: "Merci : votre demande d'estimation a bien été reçue",
    description:
      "Votre demande d'estimation de porcelaine ancienne a bien été reçue. Nous la traitons rapidement : merci de ne pas envoyer plusieurs formulaires.",
    path: "/merci",
  }),
  robots: { index: false, follow: false },
};

/**
 * Conversions améliorées Google Ads (même mécanisme que maison-philatelie.fr).
 * Script exécuté à l'analyse de la page, donc AVANT la balise Google :
 * 1. lit `email` et `tel` dans l'URL et les efface aussitôt (l'adresse ne contient plus de donnée
 *    personnelle quand la balise Google se charge) ;
 * 2. les normalise (e-mail en minuscules, téléphone au format E.164) ;
 * 3. prépare `window.__declareUserData` (gtag « set user_data »), appelé par MerciUserData si le
 *    visiteur a accepté les cookies, ou plus tard par le bandeau s'il accepte ensuite.
 */
const READ_AND_CLEAR_USER_DATA = String.raw`(function () {
  var params = new URLSearchParams(window.location.search);
  var rawEmail = params.get('email');
  var rawTel = params.get('tel');

  if (params.has('email') || params.has('tel')) {
    params.delete('email');
    params.delete('tel');
    var rest = params.toString();
    history.replaceState(null, '', window.location.pathname + (rest ? '?' + rest : '') + window.location.hash);
  }

  var email = (rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) email = '';

  var phone = '';
  if (rawTel) {
    var digits = rawTel.replace(/\D/g, '');
    if (digits.indexOf('00') === 0) phone = '+' + digits.slice(2);
    else if (/^0[1-9]\d{8}$/.test(digits)) phone = '+33' + digits.slice(1);
    else if (/^33[1-9]\d{8}$/.test(digits)) phone = '+' + digits;
    else if (/^[+\s]/.test(rawTel) && digits.length >= 8 && digits.length <= 15) phone = '+' + digits;
    if (phone && !/^\+\d{8,15}$/.test(phone)) phone = '';
  }
  if (!email && !phone) return;

  window.__declareUserData = function () {
    var userData = {};
    if (email) userData.email = email;
    if (phone) userData.phone_number = phone;
    window.gtag('set', 'user_data', userData);
    window.__declareUserData = undefined;
  };
})();`;

export default function ThanksPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: READ_AND_CLEAR_USER_DATA }} />
      <MerciUserData />
      {/* Événement de conversion Google Ads « Formulaire - Porcelaine » : uniquement sur cette page,
          exécuté après la balise Google du layout (AW-18503417665). */}
      <Script id="gtag-conversion-formulaire" strategy="afterInteractive">
        {`gtag('event', 'conversion', {'send_to': 'AW-18503417665/ydrMCJDekbwdEMH-jvdE'});`}
      </Script>
      <section className="page-hero thanks">
        <div className="container">
          <p className="eyebrow">Demande envoyée</p>
          <h1 className="h1">Merci, votre demande a bien été reçue</h1>
          <p className="lead">
            Nous avons bien reçu votre formulaire et nous traitons votre demande rapidement. Un expert examine vos
            photos puis revient vers vous avec une estimation argumentée.
          </p>

          <div className="thanks__notice" role="note">
            <h2 className="h3">Un seul envoi suffit</h2>
            <p>
              Merci de ne pas envoyer plusieurs formulaires : des envois répétés peuvent faire classer vos messages
              dans les courriers indésirables (spam) et retarder notre réponse.
            </p>
            <p>
              Pensez à vérifier votre dossier de courriers indésirables, au cas où notre réponse s'y trouverait.
            </p>
          </div>

          <div className="actions">
            <Button href="/">Retour à l'accueil</Button>
            <Button href="/expertises" variant="ghost">Découvrir nos expertises</Button>
          </div>
        </div>
      </section>
    </>
  );
}
