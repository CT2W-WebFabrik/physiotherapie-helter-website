export const photos = [
    {
        "file": "praxis/praxis_1",
        "alt": "Empfang der Physiotherapie Helter in Mosbach",
        "width": 1024,
        "height": 687,
        "widths": [
            480,
            800,
            1024
        ]
    },
    {
        "file": "praxis/praxis_2",
        "alt": "Behandlungsraum der Physiotherapie Helter in Mosbach",
        "width": 1024,
        "height": 687,
        "widths": [
            480,
            800,
            1024
        ]
    },
    {
        "file": "praxis/praxis_3",
        "alt": "Sitzecke in der Praxis",
        "width": 1024,
        "height": 687,
        "widths": [
            480,
            800,
            1024
        ]
    },
    {
        "file": "praxis/praxis_4",
        "alt": "Übungsraum mit Matten und Gymnastikbällen",
        "width": 1024,
        "height": 687,
        "widths": [
            480,
            800,
            1024
        ]
    },
    {
        "file": "praxis/praxis_5",
        "alt": "Hund auf dem geschlossenen Toilettendeckel im Praxis-WC",
        "width": 461,
        "height": 687,
        "widths": []
    },
    {
        "file": "aerztehaus-mosbach",
        "alt": "Ärztehaus Mosbach - Standort der Praxis",
        "width": 678,
        "height": 515,
        "widths": [
            480,
            678
        ]
    }
];

export const photoSizes = '(max-width: 560px) 90vw, (max-width: 960px) 44vw, (max-width: 1960px) 30vw, 580px';

export const treatmentRoom = photos.find(({ file }) => file === 'praxis/praxis_2')!;
