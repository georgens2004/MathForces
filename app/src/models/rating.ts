import heraldBadgeImg from "../media/badges/herald.png";
import guardianBadgeImg from "../media/badges/guardian.png"
import crusaderBadgeImg from "../media/badges/crusader.png"
import archonBadgeImg from "../media/badges/archon.png"
import legendBadgeImg from "../media/badges/legend.png"
import ancientBadgeImg from "../media/badges/ancient.png"
import divineBadgeImg from "../media/badges/divine.png"
import immortalBadgeImg from "../media/badges/immortal.png"
import titanBadgeImg from "../media/badges/titan.png";

interface IRank {
    name: string,
    rating: number,
    color: string,
    src: any,
}

export default class Rating {    

    static RATING_DEFAULT = 500;

    static rankBadges = [
        {
            name: "Herald",
            rating: 0,
            color: "rgb(30, 150, 0)",
            src: heraldBadgeImg
        },
        {
            name: "Guardian",
            rating: 800,
            color: "rgb(190, 135, 100)",
            src: guardianBadgeImg
        },
        {
            name: "Crusader",
            rating: 1100,
            color: "rgb(105, 200, 150)",
            src: crusaderBadgeImg
        },
        {
            name: "Archon",
            rating: 1400,
            color: "rgb(150, 145, 0)",
            src: archonBadgeImg
        },
        {
            name: "Legend",
            rating: 1700,
            color: "rgb(230, 225, 0)",
            src: legendBadgeImg
        },
        {
            name: "Ancient",
            rating: 2000,
            color: "rgb(150, 0, 255)",
            src: ancientBadgeImg
        },
        {
            name: "Divine",
            rating: 2400,
            color: "rgb(255, 205, 0)",
            src: divineBadgeImg
        },
        {
            name: "Immortal",
            rating: 2700,
            color: "rgb(255, 75, 0)",
            src: immortalBadgeImg
        },
        {
            name: "Titan",
            rating: 3000,
            color: "rgb(175, 0, 0)",
            src: titanBadgeImg
        }
    ];

    static getRank(rating: number): IRank {
        for (let i = Rating.rankBadges.length - 1; i >= 0; i--) {
            if (rating >= Rating.rankBadges[i].rating) {
                return Rating.rankBadges[i];
            }
        }
        return Rating.rankBadges[0];
    }
}
