// 04　二维数组找最大值和行列号
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a[3][3]={{-8,-2,-5},{-9,-3,-1},{-7,-1,-6}};
    int best=a[0][0];
    int r=0,c=0;
    for(int i=0;i<3;++i)
        for(int j=0;j<3;++j)
            if(a[i][j]>best){
                best=a[i][j];
                r=i;
    c=j;
            }
    cout<<best<<" "<<r<<" "<<c;
    return 0;
}
