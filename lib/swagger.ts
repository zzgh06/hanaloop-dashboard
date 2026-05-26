import { createSwaggerSpec } from 'next-swagger-doc';

export function getApiDocs() {
  return createSwaggerSpec({
    apiFolder: 'app/api',
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'HanaLoop PCF Dashboard API',
        version: '1.0.0',
        description: '탄소 배출 활동 데이터 관리 API',
      },
      tags: [
        { name: 'activities', description: '활동 데이터 CRUD' },
        { name: 'emission-factors', description: '배출계수 조회' },
        { name: 'companies', description: '회사 데이터 조회' },
        { name: 'posts', description: '메모/노트 CRUD' },
        { name: 'import', description: 'Excel 임포트' },
      ],
    },
  });
}
