// Match the Institute site's GA4 property. Never count rehearsals or notes windows.
const presenter = new URLSearchParams(location.search).has("presenter");
if (import.meta.env.PROD && location.hostname === "ethical.institute" && !presenter) {
  const loadAnalytics = () => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "G-L2HXV1W6H6", {
      page_title: document.title,
      page_location: location.href.split("#")[0],
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-L2HXV1W6H6";
    document.head.append(script);
  };
  if (document.readyState === "complete") loadAnalytics();
  else window.addEventListener("load", loadAnalytics, { once: true });
}
