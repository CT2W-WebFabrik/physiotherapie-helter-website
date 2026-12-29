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
        "alt": "Freundliches Praxisambiente",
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

export const photoSizes = '(max-width: 400px) calc(100vw - 32px), (max-width: 860px) calc(50vw - 26px), 380px';

export const treatmentRoom = photos.find(({ file }) => file === 'praxis/praxis_2')!;
