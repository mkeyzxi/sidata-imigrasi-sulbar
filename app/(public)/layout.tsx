import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo'

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'GovernmentOrganization',
      name: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat',
      alternateName: SITE_NAME,
      parentOrganization: {
        '@type': 'GovernmentOrganization',
        name: 'Kementerian Imigrasi dan Pemasyarakatan Republik Indonesia',
      },
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      description: DEFAULT_DESCRIPTION,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Jl. H. Abdul Malik Pattana Endeng, Komp. Perkantoran Gubernur, Rangas',
        addressLocality: 'Mamuju',
        addressRegion: 'Sulawesi Barat',
        addressCountry: 'ID',
      },
      areaServed: {
        '@type': 'AdministrativeArea',
        name: 'Sulawesi Barat, Indonesia',
      },
    },
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: 'id-ID',
    },
  ],
}

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
