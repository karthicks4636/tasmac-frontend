
import "../styles/globals.scss";
import Contentlayout from "@/shared/layout-components/layout/content-layout";
import Authenticationlayout from "@/shared/layout-components/layout/authentication-layout";
import Landingpagelayout from "@/shared/layout-components/layout/landingpage-layout";
import Pagelayout from "@/shared/layout-components/layout/page-layout";
import Propixlayout from "@/shared/layout-components/layout/propix-layout";
import Sidelesslayout from "@/shared/layout-components/layout/sideless-layout";

const layouts = {

  Contentlayout: Contentlayout,
  Pagelayout:Pagelayout,
  Landingpagelayout: Landingpagelayout,
  Authenticationlayout: Authenticationlayout,
  Propixlayout: Propixlayout,
  Sidelesslayout: Sidelesslayout,

};
function MyApp({ Component, pageProps }) {
  
  const Layout = layouts[Component.layout] || ((pageProps) => <Component>{pageProps}</Component>);
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;
