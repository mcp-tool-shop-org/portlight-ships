// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://mcp-tool-shop-org.github.io',
  base: '/portlight-ships',
  integrations: [
    starlight({
      title: 'portlight-ships',
      description: 'Canon-driven 3D-turntable-to-LoRA naval ship-anatomy and 2.5D sprite pipeline.',
      logo: {
        src: './src/assets/logo.png',
        alt: 'portlight-ships',
        href: '/portlight-ships/',
        replacesTitle: false,
      },
      disable404Route: true,
      components: {
        Search: './src/components/Search.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/mcp-tool-shop-org/portlight-ships' },
      ],
      sidebar: [
        {
          label: 'Handbook',
          items: [{ autogenerate: { directory: 'handbook' } }],
        },
      ],
      customCss: ['./src/styles/starlight-custom.css'],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
