import type { ComponentType } from "react";
import { Layout } from "./components/layout";
import { PageHeader } from "./components/page-header";
import { href, useRoute } from "./lib/router";
import Home from "./pages/home";
import GettingStarted from "./pages/getting-started";
import Virtualization from "./pages/virtualization";
import Schema from "./pages/schema";
import Spanning from "./pages/spanning";
import Resizable from "./pages/resizable";
import Examples from "./pages/examples";
import Svelte from "./pages/svelte";
import Api from "./pages/api";
import STableReference from "./pages/stable";
import Migration from "./pages/migration";
import Limitations from "./pages/limitations";

const ROUTES: Record<string, ComponentType> = {
  "/": Home,
  "/getting-started": GettingStarted,
  "/virtualization": Virtualization,
  "/schema": Schema,
  "/spanning": Spanning,
  "/resizable": Resizable,
  "/examples": Examples,
  "/svelte": Svelte,
  "/api": Api,
  "/stable": STableReference,
  "/migration": Migration,
  "/limitations": Limitations,
};

const NotFound = () => (
  <>
    <PageHeader
      eyebrow="404"
      title="Page not found"
      lead="That page doesn't exist. Use the navigation to find what you're looking for, or jump back to the introduction."
    />
    <a className="btn btn-primary" href={href("/")}>
      Back to introduction
    </a>
  </>
);

const App = () => {
  const route = useRoute();
  const Page = ROUTES[route];

  return (
    <Layout route={route}>
      {Page ? <Page /> : <NotFound />}
    </Layout>
  );
};

export default App;
