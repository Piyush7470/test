'use client'

import { motion } from 'framer-motion'
import { ArrowRightIcon, PlayIcon, StarIcon, UserGroupIcon, AcademicCapIcon, BriefcaseIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useAuth } from './contexts/AuthContext'
import Navigation from './components/Navigation'

export default function HomePage() {
  const { user } = useAuth()

  const features = [
    {
      icon: AcademicCapIcon,
      title: 'Expert-Led Courses',
      description: 'Learn from industry professionals with years of experience in their fields.'
    },
    {
      icon: PlayIcon,
      title: 'Interactive Learning',
      description: 'Engage with video lessons, quizzes, and hands-on projects.'
    },
    {
      icon: UserGroupIcon,
      title: 'Community Support',
      description: 'Join a community of learners and get help when you need it.'
    },
    {
      icon: BriefcaseIcon,
      title: 'Career Placement',
      description: 'Get job opportunities and career guidance from our placement services.'
    }
  ]

  const stats = [
    { number: '10,000+', label: 'Students Enrolled' },
    { number: '500+', label: 'Courses Available' },
    { number: '50+', label: 'Expert Instructors' },
    { number: '95%', label: 'Success Rate' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navigation />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container-responsive py-20 lg:py-32 pt-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white">
                  Learn,{' '}
                  <span className="text-gradient-primary">Grow</span>,{' '}
                  <span className="text-gradient-primary">Succeed</span>
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl">
                  Master the skills you need to advance your career with our comprehensive 
                  learning platform. From programming to design, we've got you covered.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link
                    href={`/${user.role}/dashboard`}
                    className="btn btn-primary text-lg px-8 py-4 hover-lift"
                  >
                    Go to Dashboard
                    <ArrowRightIcon className="w-5 h-5 ml-2" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/register"
                      className="btn btn-primary text-lg px-8 py-4 hover-lift"
                    >
                      Get Started Free
                      <ArrowRightIcon className="w-5 h-5 ml-2" />
                    </Link>
                    <Link
                      href="/auth/login"
                      className="btn btn-outline text-lg px-8 py-4 hover-lift"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>

              <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center space-x-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 border-2 border-white dark:border-gray-800"
                      />
                    ))}
                  </div>
                  <span>10,000+ students enrolled</span>
                </div>
                <div className="flex items-center space-x-1">
                  <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>4.9/5 rating</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <div className="aspect-video rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 p-8 text-white">
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 mx-auto bg-white/20 rounded-full flex items-center justify-center">
                        <PlayIcon className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-semibold">Start Learning Today</h3>
                      <p className="text-blue-100">Join thousands of learners worldwide</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-yellow-400 rounded-full opacity-20 animate-pulse" />
              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-pink-400 rounded-full opacity-20 animate-pulse delay-1000" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="container-responsive">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-gradient-primary mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container-responsive">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose CodeDevh?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              We provide everything you need to accelerate your learning journey and advance your career.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card hover-lift p-6 text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-primary rounded-full flex items-center justify-center">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary">
        <div className="container-responsive text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of learners who have already transformed their careers with CodeDevh.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link
                  href={`/${user.role}/dashboard`}
                  className="btn bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4"
                >
                  Continue Learning
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/register"
                    className="btn bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    href="/courses"
                    className="btn border-2 border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8 py-4"
                  >
                    Browse Courses
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
