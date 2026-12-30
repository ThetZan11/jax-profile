import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PortfolioService } from './portfolio.service';

describe('PortfolioService', () => {
  let service: PortfolioService;

  const mockPrisma = {
    siteContent: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    skill: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
      create: jest.fn(),
    },
    softwareTool: {
      findMany: jest.fn(),
    },
    project: {
      findMany: jest.fn(),
    },
    socialLink: {
      findMany: jest.fn(),
    },
    siteEvent: {
      groupBy: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PortfolioService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = moduleRef.get(PortfolioService);
  });

  it('normalizes phoneLink and strips @ from instagram on updateContent', async () => {
    mockPrisma.siteContent.findUnique.mockResolvedValue({ id: 1 });
    mockPrisma.siteContent.update.mockImplementation(({ data }) =>
      Promise.resolve({ id: 1, ...data }),
    );

    const updated = await service.updateContent({
      instagram: '@jax_creator',
      phoneDisplay: '+95 996 737 4114',
      email: 'yeyintzayyar2022@gmail.com',
    });

    expect(mockPrisma.siteContent.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: expect.objectContaining({
        instagram: 'jax_creator',
        phoneDisplay: '+95 996 737 4114',
        phoneLink: '+959967374114',
      }),
    });
    expect(updated).toBeDefined();
  });

  it('rejects invalid email on updateContent', async () => {
    mockPrisma.siteContent.findUnique.mockResolvedValue({ id: 1 });
    await expect(
      service.updateContent({ email: 'not-an-email' }),
    ).rejects.toThrow('Please enter a valid email address');
  });

  it('returns public portfolio payload', async () => {
    mockPrisma.siteContent.findUnique.mockResolvedValue({
      id: 1,
      displayName: 'Zayyar',
    });
    mockPrisma.skill.findMany.mockResolvedValue([]);
    mockPrisma.softwareTool.findMany.mockResolvedValue([]);
    mockPrisma.project.findMany.mockResolvedValue([]);
    mockPrisma.socialLink.findMany.mockResolvedValue([]);

    const data = await service.getPublicPortfolio();
    expect(data.content.displayName).toBe('Zayyar');
    expect(data.skills).toEqual([]);
  });
});
