import request from '@apis/request';

const Path = {
  COURSE_REPORT: '/user-report/v1/reports',
};

const reportCourse = (description: string): Promise<void> => {
  return request
    .post(Path.COURSE_REPORT, {
      type: 'course',
      description,
    })
    .then(response => response.data);
};

export default {
  reportCourse,
};
