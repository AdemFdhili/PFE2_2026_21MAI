'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {Button,Form,Input,Upload,Layout,Typography,Card,Row,Col,Space,Avatar,Tag,Divider, Flex,} from 'antd'
import {SearchOutlined,CalendarOutlined,UploadOutlined,DownOutlined,LinkedinOutlined,TwitterOutlined,GithubOutlined,ArrowRightOutlined,} from '@ant-design/icons'
import Logo from '../../assets/logopic.png'
import interfacePic from '../../assets/interfacePic.png'
import { getJobs } from '@/app/api/jobs'
import Image from 'next/image'
import {missionCards,features,testimonials,renderMissionIcon,renderFeatureIcon,} from '../../../lib/M_data'

const { Header, Footer, Content } = Layout
const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

const NAV_LINKS = [
    { label: 'Our Mission', section: 'mission' },
    { label: 'Benefits',    section: 'benefits' },
    { label: 'Open Roles',  section: 'roles' },
    { label: 'Contact',     section: 'contact' },
]

const scrollTo = (sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function CandidateInterfacePage() {
    const router = useRouter()
    const [form] = Form.useForm()
    const [activeNav, setActiveNav] = useState('Our Mission')

    const { data: jobs = [], isLoading } = useQuery({
        queryKey: ['candidate-interface-jobs'],
        queryFn: () => getJobs(),
    })

    const visibleJobs = (jobs as any[]).slice(0, 3)
    const previewJob = (jobs as any[])[3] ?? null

    return (
        <Layout className="min-h-screen !bg-[#FEF7FF]">

            <Header className="fd fd-1 sticky top-0 z-50 !h-[72px] !px-8 flex items-center justify-between !bg-white/80 backdrop-blur-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <Image src={Logo} alt="logo" className="h-8 w-auto" />

                <Space size={32} className="hidden md:flex">
                    {NAV_LINKS.map((link) => (
                        <button
                            key={link.label}
                            onClick={() => {
                                setActiveNav(link.label)
                                scrollTo(link.section)
                            }}
                            className={[
                                'bg-transparent border-0 border-x-0 border-t-0 cursor-pointer pb-1 transition-colors',
                                'font-[Manrope,sans-serif] font-semibold text-[14px] leading-[20px] tracking-[-0.35px]',
                                activeNav === link.label
                                    ? 'text-[#9333EA] border-b-2 border-[#9333EA]'
                                    : 'text-[#475569] border-b-2 border-transparent hover:text-[#9333EA]',
                            ].join(' ')}
                        >
                            {link.label}
                        </button>
                    ))}
                </Space>

                <Space size={18}>
                    <Button
                        type="text"
                        className="!font-[Manrope,sans-serif] !font-semibold !text-[14px] !text-[#475569] hover:!text-[#1D1A22]"
                        onClick={() => router.push('/login')}
                    >
                        Login
                    </Button>
                    <Button
                        type="primary"
                        shape="round"
                        className="!bg-[#7F56D9] !border-[#7F56D9] !h-[38px] !px-6 !font-[Manrope,sans-serif] !font-semibold !text-[14px]"
                        onClick={() => router.push('/condidat/jobs')}
                    >
                        Apply Now
                    </Button>
                </Space>
            </Header>

            <Content>

                {/* Hero */}
                <section className="relative bg-[#FEF7FF] px-8 pt-20 pb-32 overflow-hidden isolate">
                    <div className="absolute w-96 h-96 -right-40 -top-40 bg-[rgba(209,188,255,0.2)] blur-[60px] rounded-full pointer-events-none z-0" />
                    <div className="relative z-[1] max-w-[1216px] mx-auto">
                        <Row align="middle" gutter={64}>
                            <Col xs={24} lg={14}>
                                <Flex vertical gap={24}>
                                    <Title
                                        level={1}
                                        className="fd fd-2 !font-[Manrope,sans-serif] !font-extrabold !text-[72px] !leading-[72px] !tracking-[-1.8px] !text-[#1D1A22] !m-0"
                                    >
                                        Join Our Team and{" "}
                                        <span style={{ color: "rgba(102, 59, 190, 1)" }}>
                                            Build the Future
                                        </span>
                                    </Title>
                                    <Paragraph className="fd fd-3 !font-[Inter,sans-serif] !text-[20px] !leading-[32px] !text-[#494453] !m-0 max-w-[576px]">
                                        Empowering visionaries to create the digital landscapes of tomorrow. We are more than a company; we are a catalyst for change.
                                    </Paragraph>
                                    <Space size={16} className="fd fd-4 pt-4">
                                        <Button
                                            type="primary"
                                            shape="round"
                                            size="large"
                                            className="!bg-[#7F56D9] !border-[#7F56D9] !h-[62px] !px-10 !font-[Manrope,sans-serif] !font-bold !text-[18px]"
                                            onClick={() => router.push('/condidat/jobs')}
                                        >
                                            Apply Now
                                        </Button>
                                        <Button
                                            shape="round"
                                            size="large"
                                            className="!bg-white !border !border-[rgba(203,195,213,0.2)] !h-[62px] !px-10 !font-[Manrope,sans-serif] !font-bold !text-[18px] !text-[#1D1A22] hover:!border-[#7F56D9] hover:!text-[#7F56D9]"
                                            onClick={() => router.push('/condidat/jobs')}
                                        >
                                            View Open Positions
                                        </Button>
                                    </Space>
                                </Flex>
                            </Col>
                            <Col xs={24} lg={10}>
                                <div className="fd fd-5 relative w-full aspect-square max-w-[460px] mx-auto isolate">
                                    <div className="w-full h-full rounded-3xl overflow-hidden shadow-[0_40px_60px_-20px_rgba(29,26,34,0.05)] relative z-0">
                                        <Image src={interfacePic} alt="Team collaboration" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(102,59,190,0.2)] to-[rgba(102,59,190,0)] z-[1]" />
                                    </div>
                                    <div className="absolute w-32 h-32 -right-6 -bottom-6 bg-[rgba(214,195,254,0.3)] blur-[32px] rounded-full z-[1]" />
                                    <div className="absolute w-24 h-24 -left-6 -top-6 bg-[rgba(127,86,217,0.2)] blur-[20px] rounded-full z-[2]" />
                                </div>
                            </Col>
                        </Row>
                    </div>
                </section>

                {/* Mission */}
                <section id="mission" className="bg-[#F8F1FD] px-8 py-24">
                    <div className="max-w-[1216px] mx-auto">
                        <Row align="middle" gutter={48}>
                            <Col xs={24} lg={12}>
                                <Flex vertical gap={24} className="pb-8">
                                    <Tag className="fd fd-2 !self-start !px-4 !py-1.5 !rounded-full !bg-[rgba(102,59,190,0.1)] !border-0 !font-[Manrope,sans-serif] !font-bold !text-[12px] !tracking-[1.2px] !uppercase !text-[#663BBE]">
                                        Our Mission
                                    </Tag>
                                    <Title
                                        level={2}
                                        className="fd fd-3 !font-[Manrope,sans-serif] !font-bold !text-[36px] !leading-[40px] !text-[#1D1A22] !m-0"
                                    >
                                        To redefine connectivity through elegant engineering.
                                    </Title>
                                    <Paragraph className="fd fd-4 !font-[Inter,sans-serif] !text-[18px] !leading-[29px] !text-[#494453] !m-0 pt-2">
                                        At Stuffly, we believe that technology should be as beautiful as it is functional. Our culture is built on the pillars of transparency, creative freedom, and radical collaboration.
                                    </Paragraph>
                                </Flex>
                            </Col>
                            <Col xs={24} lg={12}>
                                <Row gutter={[24, 24]}>
                                    {missionCards.map((card, i) => (
                                        <Col xs={12} key={card.title}>
                                            <Card
                                                className={`fd fd-${i + 3} !bg-white !rounded-2xl !border-0 !shadow-[0_40px_60px_-20px_rgba(29,26,34,0.05)] hover:!shadow-md transition-shadow`}
                                                styles={{ body: { padding: '32px 32px 56px' } }}
                                            >
                                                <Space orientation="vertical" size={8}>
                                                    {renderMissionIcon(card.iconKey)}
                                                    <Text strong className="!font-[Manrope,sans-serif] !text-[20px] !leading-[28px] !text-[#1D1A22]">
                                                        {card.title}
                                                    </Text>
                                                    <Text className="!font-[Inter,sans-serif] !text-[14px] !leading-[20px] !text-[#494453]">
                                                        {card.text}
                                                    </Text>
                                                </Space>
                                            </Card>
                                        </Col>
                                    ))}
                                </Row>
                            </Col>
                        </Row>
                    </div>
                </section>

                {/* Benefits */}
                <section id="benefits" className="bg-[#FEF7FF] py-24 px-8">
                    <div className="max-w-[1216px] mx-auto">
                        <Flex vertical align="center" gap={16} className="mb-16">
                            <Title
                                level={2}
                                className="fd fd-2 !font-[Manrope,sans-serif] !font-bold !text-[36px] !leading-[40px] !text-center !text-[#1D1A22] !m-0 !mb-5"
                            >
                                Why Join Stuffly?
                            </Title>
                            <Paragraph className="fd fd-3 !font-[Inter,sans-serif] !text-[16px] !leading-[24px] !text-center !text-[#494453] !m-0 max-w-[672px] !mb-15">
                                We offer more than just a paycheck. We offer a space where your work actually matters.
                            </Paragraph>
                        </Flex>
                        <Row gutter={[16, 16]}>
                            {features.map((item, i) => (
                                <Col xs={24} md={8} key={item.title}>
                                    <Card
                                        className={`fd fd-${i + 4} !bg-[#F8F1FD] !rounded-[32px] !border-0 h-full`}
                                        styles={{ body: { padding: 40, display: 'flex', flexDirection: 'column', gap: 16 } }}
                                    >
                                        <div className="w-[57px] h-[57px] rounded-2xl bg-[rgba(209,188,255,0.3)] flex items-center justify-center flex-shrink-0">
                                            {renderFeatureIcon(item.iconKey)}
                                        </div>
                                        <Space orientation="vertical" size={8} className="pt-4">
                                            <Text strong className="!font-[Manrope,sans-serif] !text-[24px] !leading-[32px] !text-[#1D1A22]">
                                                {item.title}
                                            </Text>
                                            <Text className="!font-[Inter,sans-serif] !text-[16px] !leading-[26px] !text-[#494453]">
                                                {item.text}
                                            </Text>
                                        </Space>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </div>
                </section>

                {/* Open Roles */}
                <section id="roles" className="bg-white py-24 px-[192px]">
                    <div className="max-w-[896px] mx-auto">
                        <Flex justify="space-between" align="flex-end" className="mb-6">
                            <Space orientation="vertical" size={4}>
                                <Title
                                    level={2}
                                    className="fd fd-2 !font-[Manrope,sans-serif] !font-bold !text-[36px] !leading-[40px] !text-[#1D1A22] !m-0 !mb-5"
                                >
                                    Open Positions
                                </Title>
                                <Text className="fd fd-3 !font-[Inter,sans-serif] !text-[16px] !leading-[24px] !text-[#494453]">
                                    Find your next challenge in our growing team.
                                </Text>
                            </Space>
                            <Button
                                type="link"
                                className="fd fd-4 !font-[Inter,sans-serif] !font-bold !text-[14px] !text-[#663BBE] !p-0"
                                onClick={() => router.push('/condidat/jobs')}
                            >
                                {(jobs as any[]).length} Roles Available
                            </Button>
                        </Flex>

                        <Flex vertical gap={4} className='!mt-10'>
                            {isLoading ? (
                                [1, 2, 3].map((s) => (
                                    <div key={s} className="h-[116px] rounded-2xl bg-[#FEF7FF] animate-pulse" />
                                ))
                            ) : visibleJobs.length === 0 ? (
                                <div className="py-12 text-center">
                                    <Text className="!font-[Inter,sans-serif] !text-[#6B7280]">No positions found.</Text>
                                </div>
                            ) : (
                                visibleJobs.map((job: any, i: number) => (
                                    <Card
                                        key={job.id}
                                        className={`fd fd-${i + 5} !bg-[#FEF7FF] !rounded-2xl !border-0 !mb-4 last:!mb-0 hover:!shadow-sm transition-shadow`}
                                        styles={{ body: { padding: '32px' } }}
                                    >
                                        <Flex justify="space-between" align="center">
                                            <Space orientation="vertical" size={4}>
                                                <Text strong className="!font-[Manrope,sans-serif] !text-[20px] !leading-[28px] !text-[#1D1A22]">
                                                    {job.job_name}
                                                </Text>
                                                <Space separator={<Text className="!text-[#494453]">•</Text>} size={16}>
                                                    {job.team && <Text className="!font-[Inter,sans-serif] !text-[14px] !text-[#494453]">{job.team}</Text>}
                                                    {job.location && <Text className="!font-[Inter,sans-serif] !text-[14px] !text-[#494453]">{job.location}</Text>}
                                                </Space>
                                            </Space>
                                            <Button
                                                type="primary"
                                                shape="round"
                                                className="!bg-[#7F56D9] !border-[#7F56D9] !h-10 !px-6 !font-[Manrope,sans-serif] !font-semibold !text-[16px]"
                                                onClick={() => router.push(`/condidat/jobs/${job.id}`)}
                                            >
                                                Apply
                                            </Button>
                                        </Flex>
                                    </Card>
                                ))
                            )}

                            {!isLoading && (
                                <div className="relative mt-2">
                                    <Card
                                        className="!bg-[#FEF7FF] !rounded-2xl !border-0 select-none pointer-events-none"
                                        styles={{ body: { padding: '32px', filter: 'blur(4px)' } }}
                                    >
                                        <Flex justify="space-between" align="center">
                                            <Space orientation="vertical" size={4}>
                                                <Text strong className="!font-[Manrope,sans-serif] !text-[20px] !leading-[28px] !text-[#1D1A22]">
                                                    {previewJob?.job_name ?? 'More Positions Available'}
                                                </Text>
                                                <Space separator={<Text className="!text-[#494453]">•</Text>} size={16}>
                                                    <Text className="!font-[Inter,sans-serif] !text-[14px] !text-[#494453]">
                                                        {previewJob?.team ?? 'Engineering'}
                                                    </Text>
                                                    <Text className="!font-[Inter,sans-serif] !text-[14px] !text-[#494453]">
                                                        {previewJob?.location ?? 'Remote'}
                                                    </Text>
                                                </Space>
                                            </Space>
                                            <Button
                                                type="primary"
                                                shape="round"
                                                className="!bg-[#7F56D9] !border-[#7F56D9] !h-10 !px-6 !font-[Manrope,sans-serif] !font-semibold !text-[16px]"
                                            >
                                                Apply
                                            </Button>
                                        </Flex>
                                    </Card>

                                    <div
                                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl cursor-pointer"
                                        style={{ background: 'linear-gradient(to bottom, rgba(254,247,255,0.4) 0%, rgba(254,247,255,0.92) 60%, rgba(254,247,255,1) 100%)' }}
                                        onClick={() => router.push('/condidat/jobs')}
                                    >
                                        <Button
                                            type="default"
                                            shape="round"
                                            icon={<ArrowRightOutlined />}
                                            iconPlacement="end"
                                            className="!bg-transparent !text-[#7F56D9] !border-0 !h-[42px] !px-7 !font-[Manrope,sans-serif] !font-semibold !text-[15px] !shadow-none"
                                        >
                                            See All Positions
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Flex>
                    </div>
                </section>

                {/* Testimonials */}
                <section className="bg-[#F2EBF7] px-8 py-24">
                    <div className="max-w-[1216px] mx-auto">
                        <Row gutter={[32, 32]} align="top">
                            <Col xs={24} lg={8}>
                                <Flex vertical gap={24} className="pb-20">
                                    <Title
                                        level={2}
                                        className="fd fd-2 !font-[Manrope,sans-serif] !font-bold !text-[36px] !leading-[40px] !text-[#1D1A22] !m-0"
                                    >
                                        Voices of Staffly
                                    </Title>
                                    <Paragraph className="fd fd-3 !font-[Inter,sans-serif] !text-[16px] !leading-[26px] !text-[#494453] !m-0 pb-2">
                                        Don't just take our word for it. Hear from the people who are building the future every single day.
                                    </Paragraph>
                                    <Divider className="fd fd-4 !border-[3px] !border-[#663BBE] !w-16 !min-w-0 !m-0 !rounded-full" />
                                </Flex>
                            </Col>

                            {testimonials.map((t, idx) => (
                                <Col xs={24} lg={8} key={t.name}>
                                    <Card
                                        className={[
                                            `fd fd-${idx + 3}`,
                                            '!bg-white !border-0 !rounded-3xl !shadow-[0_40px_60px_-20px_rgba(29,26,34,0.05)] relative isolate',
                                            idx === 1 ? 'mt-6' : '',
                                        ].join(' ')}
                                        styles={{ body: { padding: '40px 40px 64px', display: 'flex', flexDirection: 'column', gap: 32 } }}
                                    >
                                        <div className="absolute top-6 right-8 opacity-10 pointer-events-none z-[2]">
                                            <span className="text-[#663BBE] text-5xl font-serif leading-none select-none">"</span>
                                        </div>
                                        <Paragraph italic className="!font-[Inter,sans-serif] !text-[18px] !leading-[29px] !text-[#1D1A22] !m-0 z-0">
                                            {t.text}
                                        </Paragraph>
                                        <Flex align="center" gap={16} className="z-[1]">
                                            <Avatar src={t.avatar} size={48} className="flex-shrink-0" />
                                            <Space orientation="vertical" size={2}>
                                                <Text strong className="!font-[Manrope,sans-serif] !text-[14px] !leading-[20px] !text-[#1D1A22]">
                                                    {t.name}
                                                </Text>
                                                <Text className="!font-[Inter,sans-serif] !text-[12px] !leading-[16px] !text-[#494453]">
                                                    {t.role}
                                                </Text>
                                            </Space>
                                        </Flex>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </div>
                </section>

                {/* Contact */}
                <section id="contact" className="bg-[#FEF7FF] py-24 px-8">
                    <div className="max-w-[768px] mx-auto">
                        <Card
                            className="fd fd-2 !bg-white !border !border-[rgba(203,195,213,0.1)] !rounded-[40px] !shadow-[0_40px_60px_-20px_rgba(29,26,34,0.05)]"
                            styles={{ body: { padding: '48px 48px 64px' } }}
                        >
                            <Flex vertical align="center" gap={16} className="mb-12">
                                <Title
                                    level={2}
                                    className="!font-[Manrope,sans-serif] !font-bold !text-[36px] !leading-[40px] !text-center !text-[#1D1A22] !m-0"
                                >
                                    Start Your Journey
                                </Title>
                                <Text className="!font-[Inter,sans-serif] !text-[16px] !leading-[24px] !text-center !text-[#494453] !mb-8">
                                    Take the first step towards a Staffly.
                                </Text>
                            </Flex>

                            <Form form={form} layout="vertical" requiredMark={false}>
                                <Row gutter={24}>
                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name="fullName"
                                            label={<Text strong className="!font-[Manrope,sans-serif] !text-[14px] !text-[#1D1A22]">Full Name</Text>}
                                            rules={[{ required: true, message: 'Required' }]}
                                        >
                                            <Input
                                                placeholder="John Doe"
                                                className="!bg-[#F8F1FD] !border-0 !rounded-xl !h-[55px] !font-[Inter,sans-serif] !text-[16px] !text-[#1D1A22] !shadow-none"
                                            />
                                        </Form.Item>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name="email"
                                            label={<Text strong className="!font-[Manrope,sans-serif] !text-[14px] !text-[#1D1A22]">Email Address</Text>}
                                            rules={[{ required: true, type: 'email', message: 'Valid email required' }]}
                                        >
                                            <Input
                                                placeholder="john@example.com"
                                                className="!bg-[#F8F1FD] !border-0 !rounded-xl !h-[55px] !font-[Inter,sans-serif] !text-[16px] !text-[#1D1A22] !shadow-none"
                                            />
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Row gutter={24}>
                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name="phone"
                                            label={<Text strong className="!font-[Manrope,sans-serif] !text-[14px] !text-[#1D1A22]">Phone Number</Text>}
                                        >
                                            <Input
                                                placeholder="+1 (555) 000-0000"
                                                className="!bg-[#F8F1FD] !border-0 !rounded-xl !h-[55px] !font-[Inter,sans-serif] !text-[16px] !text-[#1D1A22] !shadow-none"
                                            />
                                        </Form.Item>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name="resume"
                                            label={<Text strong className="!font-[Manrope,sans-serif] !text-[14px] !text-[#1D1A22]">Resume Upload</Text>}
                                            valuePropName="fileList"
                                            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
                                        >
                                            <Upload accept=".pdf,.doc,.docx" maxCount={1} beforeUpload={() => false}>
                                                <button
                                                    type="button"
                                                    className="w-full h-[51px] rounded-xl bg-[#F8F1FD] border-2 border-dashed border-[rgba(203,195,213,0.3)] flex items-center gap-3 px-4 font-[Inter,sans-serif] text-[14px] text-[#494453] cursor-pointer hover:border-[#7F56D9] hover:text-[#7F56D9] transition-colors"
                                                >
                                                    <UploadOutlined />
                                                    Choose PDF or Doc.
                                                </button>
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>

                                <Form.Item
                                    name="coverLetter"
                                    label={<Text strong className="!font-[Manrope,sans-serif] !text-[14px] !text-[#1D1A22]">Cover Letter</Text>}
                                >
                                    <TextArea
                                        rows={4}
                                        placeholder="Tell us why you're a visionary..."
                                        className="!bg-[#F8F1FD] !border-0 !rounded-xl !font-[Inter,sans-serif] !text-[16px] !text-[#1D1A22] !resize-none !shadow-none"
                                    />
                                </Form.Item>

                                <Form.Item className="!mb-0">
                                    <Button
                                        type="primary"
                                        block
                                        shape="round"
                                        size="large"
                                        className="!bg-[#7F56D9] !border-[#7F56D9] !h-[68px] !font-[Manrope,sans-serif] !font-bold !text-[18px] hover:!bg-[#6d45c7]"
                                        onClick={() => form.submit()}
                                    >
                                        Submit Application
                                    </Button>
                                </Form.Item>
                            </Form>
                        </Card>
                    </div>
                </section>

            </Content>

            <Footer className="!bg-[#F8FAFC] !p-0 border-t border-[#F1F5F9]">
                <div className="max-w-[1280px] mx-auto px-8 py-16">
                    <Flex justify="space-between" align="center" wrap gap={32}>
                        <Space orientation="vertical" size={4}>
                            <Text strong className="!font-[Inter,sans-serif] !text-[18px] !leading-[28px] !text-[#1D1A22]">
                                Stuffly
                            </Text>
                            <Text className="!font-[Inter,sans-serif] !text-[14px] !leading-[23px] !text-[#64748B]">
                                © 2026 Stuffly. Built for the future of work.
                            </Text>
                        </Space>

                        <Space size={32} wrap>
                            {['Privacy Policy', 'Terms of Service', 'Diversity & Inclusion', 'Contact Support'].map((link) => (
                                <Button key={link} type="link" className="!font-[Inter,sans-serif] !text-[14px] !text-[#64748B] !underline !opacity-80 hover:!opacity-100 !p-0">
                                    {link}
                                </Button>
                            ))}
                        </Space>

                        <Space size={24}>
                            <Button type="text" icon={<TwitterOutlined className="text-[17px]" />} className="!text-[#94A3B8] hover:!text-[#663BBE]" />
                            <Button type="text" icon={<LinkedinOutlined className="text-[24px]" />} className="!text-[#94A3B8] hover:!text-[#663BBE]" />
                            <Button type="text" icon={<GithubOutlined className="text-[18px]" />} className="!text-[#94A3B8] hover:!text-[#663BBE]" />
                        </Space>
                    </Flex>
                </div>
            </Footer>

        </Layout>
    )
}