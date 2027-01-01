import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';

import styles from './index.module.css';

type Item = [label: string, to: string];

const PROVIDER: Item[] = [
  ['Check the requirements', '/getting-started/requirements'],
  ['Install on a fresh server', '/install-in-a-fresh-server'],
  ['Update EHM', '/ehm/ehm-update'],
  ['Set up resource limits', '/ehm/resource-monitoring'],
];
const CUSTOMER: Item[] = [
  ['Find your way around ECP', '/ecp/ecp-overview'],
  ['Deploy from Git', '/ecp/deploy-from-git'],
  ['Import sites from cPanel', '/ecp/import-from-cpanel'],
  ['Back up your files and databases', '/ecp/backups'],
];
const MORE: {title: string; items: Item[]}[] = [
  {title: 'Something is broken', items: [['Troubleshooting', '/reference/troubleshooting'], ['Ports and services', '/reference/ports-and-services']]},
  {title: 'Connect other systems', items: [['Billing integration API', '/integrations/billing-api'], ['Git providers', '/ehm/git-integrations-setup']]},
  {title: 'Know the product', items: [['All features', '/features'], ['What EHM and ECP are', '/intro']]},
];

const List = ({items}: {items: Item[]}): JSX.Element => (
  <ul>{items.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
);

export default function Home(): JSX.Element {
  return (
    <Layout description="Guides for installing, running and using EHM (Epic Hosting Manager) and ECP (Epic Control Panel).">
      <main className={`container ${styles.home}`}>
        <h1>What do you want to do?</h1>
        <p className={styles.lead}>Guides for EHM, the panel that runs the server, and ECP, the panel each hosting customer gets.</p>
        <div className={styles.start}>
          <section className={styles.card}>
            <img src={useBaseUrl('/img/ehm-icon.svg')} alt="" />
            <h2>I run the server</h2>
            <List items={PROVIDER} />
          </section>
          <section className={`${styles.card} ${styles.customer}`}>
            <img src={useBaseUrl('/img/ecp-icon.svg')} alt="" />
            <h2>I have a hosting account</h2>
            <List items={CUSTOMER} />
          </section>
        </div>
        <div className={styles.more}>
          {MORE.map((m) => <section key={m.title}><h2>{m.title}</h2><List items={m.items} /></section>)}
        </div>
      </main>
    </Layout>
  );
}
