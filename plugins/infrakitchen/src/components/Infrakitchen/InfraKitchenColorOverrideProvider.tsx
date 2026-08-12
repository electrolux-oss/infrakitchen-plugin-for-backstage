import { PropsWithChildren, useEffect, useMemo } from 'react';
import { useTheme as useBackstageTheme } from '@material-ui/core/styles';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const resolveMode = (paletteType?: string): 'light' | 'dark' =>
  paletteType === 'dark' ? 'dark' : 'light';

export const InfraKitchenColorOverrideProvider = ({
  children,
}: PropsWithChildren<{}>) => {
  const backstageTheme = useBackstageTheme();
  const palette = backstageTheme?.palette ?? {};
  const paletteType = (palette as any)?.type ?? (palette as any)?.mode;
  const themeMode = resolveMode(paletteType);

  const textPrimary = palette?.text?.primary ?? '#f7f9fc';
  const textSecondary = palette?.text?.secondary ?? 'rgba(255, 255, 255, 0.6)';
  const backgroundPaper = palette?.background?.paper ?? '#0b1220';
  const dividerColor = palette?.divider;
  const primaryMain = palette?.primary?.main ?? '#4e9bff';

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: themeMode,
          primary: {
            main: primaryMain,
          },
          background: {
            default: palette?.background?.default ?? backgroundPaper,
            paper: backgroundPaper,
          },
          text: {
            primary: textPrimary,
            secondary: textSecondary,
          },
          divider: dividerColor,
        },
      }),
    [
      backgroundPaper,
      dividerColor,
      palette?.background?.default,
      primaryMain,
      textPrimary,
      textSecondary,
      themeMode,
    ],
  );

  useEffect(() => {
    const body = document.body;
    const noopCleanup = () => {};

    if (!body) {
      return noopCleanup;
    }

    const previousIk = body.getAttribute('data-ik-color-scheme');
    const previousMui = body.getAttribute('data-mui-color-scheme');

    body.setAttribute('data-ik-color-scheme', themeMode);
    body.setAttribute('data-mui-color-scheme', themeMode);

    return () => {
      if (previousIk) {
        body.setAttribute('data-ik-color-scheme', previousIk);
      } else {
        body.removeAttribute('data-ik-color-scheme');
      }

      if (previousMui) {
        body.setAttribute('data-mui-color-scheme', previousMui);
      } else {
        body.removeAttribute('data-mui-color-scheme');
      }
    };
  }, [themeMode]);

  return (
    <ThemeProvider theme={muiTheme}>
      <div
        data-mui-color-scheme={themeMode}
        data-ik-color-scheme={themeMode}
        style={{ display: 'contents' }}
      >
        {children}
      </div>
    </ThemeProvider>
  );
};
