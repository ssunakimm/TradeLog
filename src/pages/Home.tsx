import bannerCalendarImg from '../assets/banner-calendar.svg';
import bannerChartImg from '../assets/banner-chart.svg';
import bannerListImg from '../assets/banner-list.svg';
import bannerNewsImg from '../assets/banner-news.svg';
import bannerStockImg from '../assets/banner-stock.svg';
import BannerItem from '../components/BannerItem';

type AppRoute = 'home' | 'dashboard' | 'add' | 'list' | 'calendar';

type BannerCard = {
  title: string;
  subtitle: string;
  cta: string;
  img: string;
  size: 'sm';
  type: 'card';
  route: Exclude<AppRoute, 'home' | 'add'>;
};

type BannerLink = {
  title: string;
  subtitle: string;
  cta: string;
  img: string;
  size: 'sm';
  type: 'link';
  href: string;
};

type BannerEntry = BannerCard | BannerLink;

const bannerList: BannerEntry[] = [
  {
    title: 'Dashboard',
    subtitle: 'Nice gradient card',
    cta: 'View',
    img: bannerChartImg,
    size: 'sm',
    type: 'card',
    route: 'dashboard',
  },
  {
    title: 'News',
    subtitle: '오늘의 뉴스',
    cta: 'View',
    img: bannerNewsImg,
    size: 'sm',
    type: 'link',
    href: 'https://news.naver.com/',
  },
  {
    title: 'Calendar',
    subtitle: 'Neat controls',
    cta: 'View',
    img: bannerCalendarImg,
    size: 'sm',
    type: 'card',
    route: 'calendar',
  },
  {
    title: 'Stock',
    subtitle: '오늘의 주식 시세',
    cta: 'View',
    img: bannerStockImg,
    size: 'sm',
    type: 'link',
    href: 'https://finance.naver.com/',
  },
  {
    title: 'List',
    subtitle: 'Soft glass design',
    cta: 'View',
    img: bannerListImg,
    size: 'sm',
    type: 'card',
    route: 'list',
  },
];

type Props = {
  onNavigate: (route: AppRoute) => void;
};

export default function Home({ onNavigate }: Props) {
  return (
    <main>
      <div className="banner__list">
        {bannerList.map((s, i) => (
          <BannerItem
            key={i}
            title={s.title}
            subtitle={s.subtitle}
            cta={s.cta}
            img={s.img}
            size={s.size}
            type={s.type}
            href={s.type === 'link' ? s.href : undefined}
            onClick={s.type === 'card' ? () => onNavigate(s.route) : undefined}
          />
        ))}
      </div>
    </main>
  );
}
