/* Najčastejšie odbory ako veľké tlačidlá: na úvodke aj v staviteli. */
export const HLAVNE = ["kadernictvo", "salon", "gastro", "upratovanie", "remeselnik", "autoservis", "fitness", "obchod", "ine"] as const;
export const IKONY: Record<string, string> = {
  kadernictvo: "M6 4l10 12M18 4L8 16M6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  salon: "M12 20c-4 0-7-3-7-6 2-1 4-.5 5 .5 0-3 1-6 2-8.5 1 2.5 2 5.5 2 8.5 1-1 3-1.5 5-.5 0 3-3 6-7 6z",
  gastro: "M4 7h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 8h2a2 2 0 0 1 0 4h-2M3 21h14",
  upratovanie: "M5 8h14l-1.5 12h-11zM9 8V5.5a3 3 0 0 1 6 0V8M5 12h14",
  remeselnik: "M4 20l8-8M12 12l3-3a4 4 0 1 1 5-5l-3 3 2 2 3-3a4 4 0 0 1-5 5l-3 3",
  autoservis: "M4 16v-3l2-5h12l2 5v3H4zM7 19v-3M17 19v-3M7.5 13h.5M16 13h.5",
  fitness: "M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10",
  obchod: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  ine: "M6 12h.5M12 12h.5M18 12h.5",
};
