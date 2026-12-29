// 06　矩阵相乘，三个循环各管什么
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a[2][3]={{1,2,3},{4,5,6}};
    int b[3][2]={{1,0},{0,1},{2,3}};
    int c[2][2];
    for(int i=0;i<2;++i)
        for(int j=0;j<2;++j){
            int sum=0;
            for(int k=0;k<3;++k)
                sum+=a[i][k]*b[k][j];
            c[i][j]=sum;
        }
    for(auto &row:c) for(int x:row) cout<<x<<" ";
    return 0;
}
