import { motion } from 'motion/react';
import { useRestaurant } from '../Context/RestaurantContext';
import { EDITORIAL_IMAGES } from '../assets/dishAssets';

export function StorySection() {
  const { settings } = useRestaurant();

  return (
    <section
      id="our-story"
      className="border-t border-black/[0.06] bg-white py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#686661]">
              {settings?.storyEyebrow || 'THE KITCHEN · HARBOUR STREET'}
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight text-[#141413] sm:text-4xl">
              {settings?.storyHeadline ||
                'Open fire, seasonal harvest, unhurried craft.'}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#686661]">
              {settings?.storyBody ||
                'Every plate begins with whole-animal dry aging, daily line-caught fish, and morning-picked greens from coastal farms.'}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-black/[0.08] pt-7">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#686661]">
                  Service Hours
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[#141413]">
                  {settings?.openingHours || 'Tue – Sun · 08:00 AM – 10:30 PM'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-[#686661]">
                  Free Delivery
                </dt>
                <dd className="font-mono-tabular mt-1.5 text-sm font-medium text-[#141413]">
                  Orders over ${settings?.freeDeliveryThreshold ?? 45}
                </dd>
              </div>
            </dl>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 lg:col-span-7">
            <motion.figure
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="overflow-hidden rounded-2xl border border-black/[0.07] sm:col-span-7"
            >
              <img
                src={settings?.storyDiningImage || EDITORIAL_IMAGES.diningRoom}
                alt="Architectural dining room with oak tables and warm lighting"
                className="h-full min-h-[260px] w-full object-cover"
                loading="lazy"
              />
            </motion.figure>

            <motion.figure
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="overflow-hidden rounded-2xl border border-black/[0.07] sm:col-span-5"
            >
              <img
                src={settings?.storyChefImage || EDITORIAL_IMAGES.chefPlating}
                alt="Executive chef carefully plating a signature dish in the kitchen"
                className="h-full min-h-[260px] w-full object-cover"
                loading="lazy"
              />
            </motion.figure>
          </div>
        </div>
      </div>
    </section>
  );
}
