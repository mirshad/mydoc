import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

export default createVuetify({
  defaults: {
    VBtn: {
      rounded: 'lg',
    },
    VCard: {
      rounded: 'lg',
      elevation: 0,
    },
    VTextField: {
      color: 'primary',
      variant: 'filled',
    },
    VTextarea: {
      color: 'primary',
      variant: 'filled',
    },
    VSelect: {
      color: 'primary',
      variant: 'filled',
    },
    VChip: {
      rounded: 'lg',
    },
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#0F766E',
          secondary: '#3D5A52',
          accent: '#2A9D8F',
          error: '#C2410C',
          info: '#0E7490',
          success: '#15803D',
          warning: '#B45309',
          background: '#F4FAF7',
          surface: '#FFFFFF',
        },
      },
    },
  },
})
