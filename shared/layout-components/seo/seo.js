
import React from "react";
import Head from "next/head";
// import favicon from "../../../public/assets/img/brand-logos/emcure-fevicon.ico";

const Seo = ({ title }) => {

//   let i = `${process.env.COMPANY_TITLE} - ${title}`;
  let i = `${title}`;

  return (
    <Head>
      <title>{i}</title>
      <link href={process.env.COMPANY_FAVICON_URL} rel="icon"></link>
      <meta name="description" content={`${process.env.COMPANY_TITLE} - Dashboard`} />
      <meta name="author" content="Propix Technologies Private Limited" />
      <meta name="keywords" content="Propix, TASMAC, tailwind nextjs, dashboard tailwind, tailwind admin, nextjs tailwind, tailwind in nextjs, admin dashboard tailwind, tailwind dashboards, tailwind template admin, tailwind and nextjs, admin panel, template dashboard, admin dashboard template, admin panel template"></meta>

    </Head>
  );
};

export default Seo;
