import type { Question } from '../lib/structured-data.ts';

export const questions: Question[] = [
    {
        "question": "Wie wird die Rezeptgebühr abgerechnet?",
        "answer": [
            "Bei gesetzlicher Krankenversicherung wird der Eigenanteil von uns für Ihre Krankenkasse eingezogen und ist nach der letzten Behandlung zu entrichten. Die Höhe richtet sich nach der verordneten Anwendung und deren Anzahl. Vorhandene Befreiungsausweise bitte vorzeigen."
        ]
    },
    {
        "question": "Wie kurzfristig kann ich einen Termin absagen?",
        "answer": [
            "Bitte sagen Sie Ihre Termine ",
            {
                "strong": "24 Stunden vorher"
            },
            " ab, damit wir diese weiter anbieten können."
        ]
    },
    {
        "question": "Muss ich ein Handtuch mitbringen?",
        "answer": [
            "Nein, jeder Patient erhält von uns ein frisches Laken mit seinem Namen versehen, um größtmögliche Hygiene zu gewährleisten."
        ]
    },
    {
        "question": "Werde ich immer vom gleichen Therapeuten behandelt?",
        "answer": [
            "Ja, Sie werden immer vom gleichen Therapeuten betreut. So stellen wir eine kontinuierliche und persönliche Behandlung sicher."
        ]
    },
    {
        "question": "Bieten Sie auch Hausbesuche an?",
        "answer": [
            "Ja, auf Wunsch führen wir Hausbesuche durch - zu Hause oder im Pflegeheim. Diese können von Ihrem Arzt verordnet werden. Termine sprechen wir gerne mit Ihnen, Ihrem Pflegedienst oder Ihrer Betreuungsperson ab."
        ]
    },
    {
        "question": "Wie vereinbare ich einen Termin?",
        "answer": [
            "Termine werden nach Vereinbarung vergeben. Rufen Sie uns einfach an unter ",
            {
                "link": "06261\u00a09397257",
                "href": "tel:+4962619397257"
            },
            " oder schreiben Sie uns eine ",
            {
                "link": "E-Mail",
                "href": "mailto:info@physiotherapie-helter.de"
            },
            "."
        ]
    }
];
