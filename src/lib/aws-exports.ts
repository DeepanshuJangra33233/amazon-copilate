const awsConfig = {
  aws_project_region: "ap-south-1",
  aws_cognito_region: "ap-south-1",
  aws_user_pools_id: process.env.NEXT_PUBLIC_USER_POOL_ID ,
  aws_user_pools_web_client_id: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID,
};

export default awsConfig;
